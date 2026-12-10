// Second Look: resolve whatever was shared to the real tokenized stock, and
// flag tokens that borrow a stock's name or an issuer's brand.
//
//   REAL         the mint is one CoinGecko lists for the stock's issuer
//   IMPOSTOR     claims a stock's name or an issuer brand, but isn't an official mint
//   NOT_A_STOCK  an ordinary token; safety facts attached
//   NOT_FOUND    nothing we could look up

import { HOUR, MINUTE, memo } from "./cache";
import { cg, UpstreamError } from "./coingecko";
import { getLiquidity } from "./gap";
import { normaliseName, parseInput, tweetHtmlToText } from "./parse";
import { getStock, listStocks, solanaTokens, type IssuerToken, type Stock } from "./registry";

/** UNVERIFIED: claims an issuer that CoinGecko's registry has no token from for this stock, so it can be neither confirmed nor refuted. */
export type Verdict = "REAL" | "IMPOSTOR" | "UNVERIFIED" | "NOT_A_STOCK" | "NOT_FOUND";

type SolToken = IssuerToken & { solanaMint: string };

export type TokenFacts = {
  mint: string;
  name: string;
  symbol: string;
  coingeckoCoinId: string | null;
  priceUsd: number | null;
  reserveUsd: number;
  volume24hUsd: number;
};

export type Safety = {
  gtScore: number | null;
  verified: boolean;
  holders: number | null;
  top10Pct: number | null;
  mintAuthority: boolean | null;
  freezeAuthority: boolean | null;
  honeypot: boolean | null;
  categories: string[];
  launchpadGraduated: boolean | null;
  warnings: string[];
};

export type Finding = {
  query: { kind: "address" | "ticker" | "name"; value: string };
  verdict: Verdict;
  headline: string;
  stock: { id: string; ticker: string; name: string; image: string | null } | null;
  /** The official token to buy instead (or the one that was shared, if real). */
  officialToken: (SolToken & { reserveUsd: number | null }) | null;
  officialTokens: (SolToken & { reserveUsd: number | null })[];
  /** What was actually shared, when it was an address. */
  token: TokenFacts | null;
  safety: Safety | null;
  lookalikes: { mint: string; name: string; symbol: string; reserveUsd: number }[];
  reasons: string[];
};

export type SecondLook = {
  input: string;
  tweet: { url: string; author: string | null; text: string } | null;
  verdict: Verdict;
  findings: Finding[];
  sources: string[];
  attribution: "Data by CoinGecko API";
};

export type Ctx = { key: string; sources: Set<string> };

export const ISSUER_BRAND = /x ?stocks?|tokeni[sz]ed|ondo|backpack|securitize|b ?stocks?|dinari|robinhood/i;
const ISSUER_SUFFIXES = ["ON", "X", "B", "R", "D"];
const QUOTE_MINTS = new Set([
  "So11111111111111111111111111111111111111112", // SOL
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
]);
const MAX_PER_KIND = 3;
const THIN_MARKET_USD = 100_000;
const num = (v: unknown) => (v == null || v === "" ? null : Number(v));

/** Cached CoinGecko call that records its source on every use. 404 becomes null. */
async function cgTracked<T>(
  ctx: Ctx,
  ttlMs: number,
  path: string,
  params: Record<string, string> = {},
): Promise<T | null> {
  const cacheKey = `sl:${path}?${new URLSearchParams(params)}`;
  const r = await memo(cacheKey, ttlMs, () =>
    cg<T>(ctx.key, path, params).catch((e) => {
      if (e instanceof UpstreamError && e.status === 404) return null;
      throw e;
    }),
  );
  if (r) ctx.sources.add(r.source.id);
  return r?.data ?? null;
}

// ---------- lookups ----------

type TokenResp = {
  data: {
    attributes: {
      address: string;
      name: string;
      symbol: string;
      coingecko_coin_id: string | null;
      price_usd: string | null;
      total_reserve_in_usd: string | null;
      volume_usd?: { h24?: string | null };
    };
  };
};

async function tokenFacts(ctx: Ctx, mint: string): Promise<TokenFacts | null> {
  const r = await cgTracked<TokenResp>(ctx, 5 * MINUTE, `/onchain/networks/solana/tokens/${mint}`);
  if (!r) return null;
  const a = r.data.attributes;
  return {
    mint: a.address,
    name: a.name,
    symbol: a.symbol,
    coingeckoCoinId: a.coingecko_coin_id,
    priceUsd: num(a.price_usd),
    reserveUsd: Math.round(num(a.total_reserve_in_usd) ?? 0),
    volume24hUsd: Math.round(num(a.volume_usd?.h24) ?? 0),
  };
}

type InfoResp = {
  data: {
    attributes: {
      gt_score: number | null;
      gt_verified?: boolean;
      holders?: { count: number | null; distribution_percentage?: { top_10?: string | null } };
      mint_authority?: string | null;
      freeze_authority?: string | null;
      is_honeypot?: string | boolean | null;
      categories?: string[];
      launchpad_details?: { completed?: boolean | null } | null;
    };
  };
};

const yesNo = (v: unknown) => (v === "yes" || v === true ? true : v === "no" || v === false ? false : null);

async function safety(ctx: Ctx, mint: string, facts: TokenFacts): Promise<Safety | null> {
  const r = await cgTracked<InfoResp>(ctx, 10 * MINUTE, `/onchain/networks/solana/tokens/${mint}/info`).catch(
    () => null,
  );
  if (!r) return null;
  const a = r.data.attributes;
  const s: Safety = {
    gtScore: a.gt_score == null ? null : Math.round(a.gt_score),
    verified: Boolean(a.gt_verified),
    holders: a.holders?.count ?? null,
    top10Pct: num(a.holders?.distribution_percentage?.top_10),
    mintAuthority: yesNo(a.mint_authority),
    freezeAuthority: yesNo(a.freeze_authority),
    honeypot: yesNo(a.is_honeypot),
    categories: a.categories ?? [],
    launchpadGraduated: a.launchpad_details ? Boolean(a.launchpad_details.completed) : null,
    warnings: [],
  };
  const w = s.warnings;
  if (s.honeypot) w.push("Flagged as a honeypot: you may not be able to sell.");
  if (s.mintAuthority) w.push("The creator can still mint more tokens.");
  if (s.freezeAuthority) w.push("The creator can freeze your tokens.");
  if (s.holders != null && s.holders < 100) w.push(`Only ${s.holders} holders.`);
  if (s.top10Pct != null && s.top10Pct > 50) w.push(`Top 10 wallets hold ${s.top10Pct.toFixed(1)}%.`);
  if (s.launchpadGraduated === false) w.push("Still on a launchpad bonding curve.");
  if (!facts.coingeckoCoinId) w.push("Not listed on CoinGecko.");
  if (facts.reserveUsd < 10_000) w.push(`Pool liquidity is only $${facts.reserveUsd.toLocaleString("en-US")}.`);
  return s;
}

type PoolResp = {
  data: { relationships: { base_token: { data: { id: string } }; quote_token: { data: { id: string } } } };
};

/** If the address is a pool (dexscreener links), return its non-quote token. */
async function poolToken(ctx: Ctx, address: string): Promise<string | null> {
  const r = await cgTracked<PoolResp>(ctx, HOUR, `/onchain/networks/solana/pools/${address}`);
  if (!r) return null;
  const base = r.data.relationships.base_token.data.id.replace(/^solana_/, "");
  const quote = r.data.relationships.quote_token.data.id.replace(/^solana_/, "");
  return QUOTE_MINTS.has(base) && !QUOTE_MINTS.has(quote) ? quote : base;
}

type SearchResp = {
  data: {
    attributes: { reserve_in_usd: string | null };
    relationships: { base_token: { data: { id: string } }; quote_token: { data: { id: string } } };
  }[];
  included?: { id: string; attributes: { address: string; name: string; symbol: string } }[];
};

type Index = { byTicker: Map<string, string>; byName: Map<string, string>; names: [string, string][] };

export function stockIndex(key: string): Promise<Index> {
  return memo("sl:index", HOUR, async () => {
    const { stocks } = await listStocks(key);
    const byTicker = new Map<string, string>();
    const byName = new Map<string, string>();
    // Sorted by volume, so the first entry wins on collisions.
    for (const s of stocks) {
      if (!byTicker.has(s.ticker)) byTicker.set(s.ticker, s.id);
      const n = normaliseName(s.name);
      if (n && !byName.has(n)) byName.set(n, s.id);
    }
    return { byTicker, byName, names: [...byName.entries()].filter(([n]) => n.length >= 4) };
  });
}

async function officialTokens(ctx: Ctx, stock: Stock) {
  const toks = await Promise.all(
    solanaTokens(stock).map(async (t) => {
      const liq = await getLiquidity(ctx.key, t.solanaMint).catch(() => null);
      if (liq) ctx.sources.add(liq.source.id);
      return { ...t, reserveUsd: liq?.reserveUsd ?? null };
    }),
  );
  return toks.sort((a, b) => (b.reserveUsd ?? 0) - (a.reserveUsd ?? 0));
}

/** Other Solana tokens that use the stock's name or ticker. */
async function lookalikes(ctx: Ctx, query: string, stock: Stock, official: Set<string>) {
  const data = await cgTracked<SearchResp>(ctx, 5 * MINUTE, "/onchain/search/pools", {
    query,
    network: "solana",
    include: "base_token,quote_token",
  }).catch(() => null);
  if (!data) return [];
  const reserve = new Map<string, number>();
  for (const p of data.data) {
    const r = Number(p.attributes.reserve_in_usd ?? 0);
    for (const side of [p.relationships.base_token, p.relationships.quote_token]) {
      const id = side.data.id;
      reserve.set(id, (reserve.get(id) ?? 0) + r);
    }
  }
  const stockName = normaliseName(stock.name);
  const tickers = new Set([stock.ticker, ...stock.tokens.map((t) => t.symbol)]);
  return (data.included ?? [])
    .map((t) => ({ ...t.attributes, reserveUsd: Math.round(reserve.get(t.id) ?? 0) }))
    .filter((t) => !official.has(t.address) && !QUOTE_MINTS.has(t.address))
    .filter((t) => normaliseName(t.name) === stockName || tickers.has(t.symbol.toUpperCase()))
    .sort((a, b) => b.reserveUsd - a.reserveUsd)
    .slice(0, 5)
    .map((t) => ({ mint: t.address, name: t.name, symbol: t.symbol, reserveUsd: t.reserveUsd }));
}

// ---------- resolution ----------

const stockView = (s: Stock) => ({ id: s.id, ticker: s.ticker, name: s.name, image: s.image });

function empty(kind: Finding["query"]["kind"], value: string): Finding {
  return {
    query: { kind, value },
    verdict: "NOT_FOUND",
    headline: "",
    stock: null,
    officialToken: null,
    officialTokens: [],
    token: null,
    safety: null,
    lookalikes: [],
    reasons: [],
  };
}

/** Which stock a ticker or token symbol refers to: TSLA, TSLAX, TSLAON... */
export async function stockForSymbol(ctx: Ctx, symbol: string): Promise<{ stock: Stock; exact: SolToken | null } | null> {
  const idx = await stockIndex(ctx.key);
  const sym = symbol.toUpperCase();
  const direct = idx.byTicker.get(sym);
  if (direct) {
    const stock = await getStock(ctx.key, direct);
    return { stock, exact: solanaTokens(stock).find((t) => t.symbol === sym) ?? null };
  }
  for (const suf of ISSUER_SUFFIXES) {
    if (!sym.endsWith(suf) || sym.length <= suf.length) continue;
    const id = idx.byTicker.get(sym.slice(0, -suf.length));
    if (!id) continue;
    const stock = await getStock(ctx.key, id);
    // Only accept a stripped suffix when an issuer really uses that symbol.
    const exact = stock.tokens.find((t) => t.symbol === sym);
    if (exact) return { stock, exact: exact.solanaMint ? (exact as SolToken) : null };
  }
  return null;
}

async function resolveTicker(ctx: Ctx, tag: string): Promise<Finding> {
  const f = empty("ticker", tag);
  const hit = await stockForSymbol(ctx, tag);
  if (!hit) {
    f.verdict = "NOT_A_STOCK";
    f.headline = `$${tag} isn't a tokenized stock CoinGecko tracks.`;
    return f;
  }
  const official = await officialTokens(ctx, hit.stock);
  f.stock = stockView(hit.stock);
  f.officialTokens = official;
  // "$TSLAX" names one issuer's token. A plain "$TSLA" means the stock, so pick the deepest market,
  // even if one issuer happens to use the bare ticker as its symbol.
  const issuerSpecific = hit.exact && tag.toUpperCase() !== hit.stock.ticker;
  f.officialToken =
    (issuerSpecific && official.find((t) => t.solanaMint === hit.exact!.solanaMint)) || official[0] || null;
  if (!f.officialToken) {
    f.verdict = "NOT_FOUND";
    f.headline = `${hit.stock.name} has no tokenized version on Solana yet.`;
    return f;
  }
  f.lookalikes = await lookalikes(ctx, tag, hit.stock, new Set(official.map((t) => t.solanaMint)));
  const stockDepth = f.officialToken.reserveUsd ?? 0;
  if (stockDepth < THIN_MARKET_USD) {
    f.reasons.push(`Thin market: the ${hit.stock.name} token has only $${stockDepth.toLocaleString("en-US")} of liquidity.`);
  }

  // "$AI" on crypto Twitter almost always means a crypto token, not C3.ai stock.
  const crypto = f.lookalikes.find((l) => l.symbol.toUpperCase() === tag.toUpperCase());
  if (!issuerSpecific && crypto && crypto.reserveUsd > Math.max(THIN_MARKET_USD, stockDepth * 10)) {
    f.verdict = "NOT_A_STOCK";
    f.headline = `$${tag} most likely means ${crypto.name}, a crypto token, not ${hit.stock.name} stock.`;
    f.reasons.push(`${crypto.name} has $${crypto.reserveUsd.toLocaleString("en-US")} of liquidity under this ticker.`);
    return f;
  }

  f.verdict = "REAL";
  f.headline = `The real $${f.officialToken.symbol} is ${f.officialToken.issuerName}'s ${hit.stock.name} token.`;
  if (f.lookalikes.length)
    f.reasons.push(`${f.lookalikes.length} other Solana token(s) use this name or ticker. Check the mint.`);
  return f;
}

const ISSUERS: [string, RegExp][] = [
  ["xstocks", /\bx ?stocks?\b/i],
  ["ondo", /\bondo\b/i],
  ["backpack", /\bbackpack\b/i],
  ["securitize", /\bsecuritize\b/i],
  ["dinari", /\bdinari\b/i],
  ["robinhood", /\brobinhood\b/i],
  ["prestocks", /\bpre ?stocks?\b/i],
];

/** Which tokenized-stock issuer a name refers to ("Netflix - Backpack Securities" -> "backpack"). */
export function issuerOf(text: string): string | null {
  return ISSUERS.find(([, re]) => re.test(text))?.[0] ?? null;
}

/**
 * A non-official token that claims to be a stock is an IMPOSTOR only when the registry
 * contradicts it: the issuer it names has a different official mint for this stock, or it
 * names no issuer. When it names an issuer the registry has no token from for this stock,
 * the registry is silent, so it is UNVERIFIED (e.g. a real issuer token CoinGecko hasn't listed yet).
 */
export function impostorOrUnverified(claimedIssuer: string | null, officialIssuerNames: string[]): "IMPOSTOR" | "UNVERIFIED" {
  if (!claimedIssuer) return "IMPOSTOR";
  return officialIssuerNames.some((n) => issuerOf(n) === claimedIssuer) ? "IMPOSTOR" : "UNVERIFIED";
}

/**
 * How strongly does a non-official token claim to be a tokenized stock?
 * - "impostor": it uses the stock's name, an issuer-specific symbol (TSLAX, NVDAON),
 *   or an issuer's brand, and isn't a CoinGecko-listed coin in its own right.
 * - "ticker": it only shares the plain ticker (e.g. a memecoin called TSLA).
 * - "none": no stock claim at all.
 * Pure, so the rules are unit-tested (secondlook.test.ts).
 */
export function claimKind(c: {
  stockMatched: boolean;
  nameMatch: boolean;
  issuerSymbol: boolean;
  issuerBrand: boolean;
  listedCoin: boolean;
}): "impostor" | "ticker" | "none" {
  if (c.stockMatched) {
    if (c.nameMatch || c.issuerSymbol) return "impostor";
    if (c.issuerBrand && !c.listedCoin) return "impostor";
    return "ticker";
  }
  // Real projects such as ONDO carry an issuer's name; only unlisted tokens are flagged.
  return c.issuerBrand && !c.listedCoin ? "impostor" : "none";
}

async function resolveAddress(ctx: Ctx, address: string): Promise<Finding> {
  const f = empty("address", address);
  let facts = await tokenFacts(ctx, address);
  if (!facts) {
    const mint = await poolToken(ctx, address).catch(() => null);
    if (mint) {
      facts = await tokenFacts(ctx, mint);
      f.reasons.push("That address is a trading pool; checked its token instead.");
    }
  }
  if (!facts) {
    f.headline = "No Solana token or pool found at that address.";
    return f;
  }
  f.token = facts;
  if (facts.mint.endsWith("pump")) f.reasons.push("Created on pump.fun.");

  // Which stock, if any, does this token claim to be?
  const idx = await stockIndex(ctx.key);
  const byName = idx.byName.get(normaliseName(facts.name));
  const bySymbol = await stockForSymbol(ctx, facts.symbol).catch(() => null);
  const claimedId = byName ?? bySymbol?.stock.id;

  if (claimedId) {
    const stock = await getStock(ctx.key, claimedId);
    const official = await officialTokens(ctx, stock);
    f.stock = stockView(stock);
    f.officialTokens = official;
    const match = official.find((t) => t.solanaMint === facts!.mint);
    if (match) {
      f.verdict = "REAL";
      f.officialToken = match;
      f.headline = `Real: ${match.issuerName}'s official ${stock.name} token.`;
      return f;
    }
    f.officialToken = official[0] ?? null;
    const kind = claimKind({
      stockMatched: true,
      nameMatch: Boolean(byName),
      // stockForSymbol only resolves a suffixed symbol when an issuer really uses it.
      issuerSymbol: Boolean(bySymbol) && facts.symbol.toUpperCase() !== stock.ticker.toUpperCase(),
      issuerBrand: ISSUER_BRAND.test(`${facts.name} ${facts.symbol}`),
      listedCoin: Boolean(facts.coingeckoCoinId),
    });
    const claimed = issuerOf(facts.name);
    if (kind === "impostor" && impostorOrUnverified(claimed, official.map((t) => t.issuerName)) === "UNVERIFIED") {
      f.verdict = "UNVERIFIED";
      f.headline = `Unverified: ${facts.name} claims an issuer CoinGecko's registry has no ${stock.name} token from.`;
      f.reasons.push(
        `CoinGecko lists ${official.length} official ${stock.name} mint(s) on Solana, none from that issuer, so this one can't be confirmed. Prefer a listed one.`,
      );
    } else if (kind === "impostor") {
      f.verdict = "IMPOSTOR";
      f.headline = `Impostor: calls itself ${facts.name} (${facts.symbol}) but isn't any official ${stock.name} token.`;
      f.reasons.push(`${stock.name} has ${official.length} official Solana mint(s); this isn't one of them.`);
    } else {
      f.verdict = "NOT_A_STOCK";
      f.headline = `Not ${stock.name} stock: ${facts.symbol} just shares its ticker.`;
    }
  } else if (
    claimKind({
      stockMatched: false,
      nameMatch: false,
      issuerSymbol: false,
      issuerBrand: ISSUER_BRAND.test(`${facts.name} ${facts.symbol}`),
      listedCoin: Boolean(facts.coingeckoCoinId),
    }) === "impostor"
  ) {
    f.verdict = "IMPOSTOR";
    f.headline = `Impostor: uses a tokenized-stock issuer's brand ("${facts.name}") but isn't a listed stock token.`;
  } else {
    f.verdict = "NOT_A_STOCK";
    f.headline = `${facts.name} (${facts.symbol}) is not a tokenized stock.`;
  }
  f.safety = await safety(ctx, facts.mint, facts);
  return f;
}

async function resolveName(ctx: Ctx, text: string): Promise<Finding[]> {
  const idx = await stockIndex(ctx.key);
  const hay = ` ${normaliseName(text)} `;
  const ids = idx.names
    .filter(([n]) => hay.includes(` ${n} `))
    .map(([, id]) => id)
    .slice(0, 2);
  return Promise.all(
    ids.map(async (id) => {
      const stock = await getStock(ctx.key, id);
      const f = await resolveTicker(ctx, stock.ticker);
      f.query = { kind: "name", value: stock.name };
      return f;
    }),
  );
}

type OEmbed = { author_name?: string; html?: string };

async function readTweet(url: string): Promise<{ url: string; author: string | null; text: string } | null> {
  return memo(`sl:tweet:${url}`, HOUR, async () => {
    const res = await fetch(`https://publish.x.com/oembed?omit_script=1&dnt=1&url=${encodeURIComponent(url)}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`oEmbed ${res.status}`);
    const j = (await res.json()) as OEmbed;
    return { url, author: j.author_name ?? null, text: tweetHtmlToText(j.html ?? "") };
  }).catch(() => null);
}

const SEVERITY: Record<Verdict, number> = { IMPOSTOR: 4, UNVERIFIED: 3, REAL: 2, NOT_A_STOCK: 1, NOT_FOUND: 0 };

export async function secondLook(apiKey: string, input: string): Promise<SecondLook> {
  const ctx: Ctx = { key: apiKey, sources: new Set() };
  let parsed = parseInput(input);
  let tweet: SecondLook["tweet"] = null;
  if (parsed.tweetUrl) {
    tweet = await readTweet(parsed.tweetUrl);
    if (tweet) {
      const inner = parseInput(tweet.text);
      parsed = {
        ...parsed,
        addresses: [...new Set([...parsed.addresses, ...inner.addresses])],
        tickers: [...new Set([...parsed.tickers, ...inner.tickers])],
        text: `${parsed.text} ${inner.text}`,
      };
    }
  }

  const findings = await Promise.all([
    ...parsed.addresses.slice(0, MAX_PER_KIND).map((a) => resolveAddress(ctx, a)),
    ...parsed.tickers.slice(0, MAX_PER_KIND).map((t) => resolveTicker(ctx, t)),
  ]);
  if (!findings.length) findings.push(...(await resolveName(ctx, parsed.text)));
  if (!findings.length) {
    const f = empty("name", parsed.text.slice(0, 80));
    f.headline =
      parsed.tweetUrl && !tweet
        ? "Couldn't read that post. Paste its text instead."
        : "No token, ticker or stock found in that.";
    findings.push(f);
  }

  // Ticker findings for a stock already covered by an address finding add nothing.
  const covered = new Set(findings.filter((f) => f.query.kind === "address" && f.stock).map((f) => f.stock!.id));
  const kept = findings.filter((f) => f.query.kind === "address" || !f.stock || !covered.has(f.stock.id));

  const verdict = kept.reduce<Verdict>((v, f) => (SEVERITY[f.verdict] > SEVERITY[v] ? f.verdict : v), "NOT_FOUND");
  return {
    input: input.slice(0, 500),
    tweet,
    verdict,
    findings: kept,
    sources: [...ctx.sources],
    attribution: "Data by CoinGecko API",
  };
}
