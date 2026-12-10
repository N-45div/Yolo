// "Check my wallet": which stock tokens in a wallet are real, fake or unverified.
// The app reads its own token accounts from Solana and sends only the mints (never
// the wallet address). We name them with CoinGecko's onchain multi-token endpoint
// (up to 30 per call) and check only the tokens that claim to be a stock, using the
// same rules as a single check (secondlook.ts), so a scan costs a few requests.

import { MINUTE, memo } from "./cache";
import { cg } from "./coingecko";
import { normaliseName } from "./parse";
import { getStock, solanaTokens, type Stock } from "./registry";
import {
  claimKind,
  impostorOrUnverified,
  ISSUER_BRAND,
  issuerOf,
  stockForSymbol,
  stockIndex,
  type Ctx,
  type Verdict,
} from "./secondlook";

export const MAX_MINTS = 150;
const CHUNK = 30;
const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const STOCK_LOOK = /x ?stocks?|tokeni[sz]ed|securities/i;

type Multi = {
  data: {
    attributes: {
      address: string;
      name: string;
      symbol: string;
      price_usd: string | null;
      coingecko_coin_id: string | null;
    };
  }[];
};

export type WalletItem = {
  mint: string;
  name: string;
  symbol: string;
  verdict: Extract<Verdict, "REAL" | "IMPOSTOR" | "UNVERIFIED">;
  headline: string;
  priceUsd: number | null;
  stock: { id: string; ticker: string; name: string } | null;
  /** For a fake or unverified token: an official one to hold instead. */
  official: { symbol: string; issuerName: string; solanaMint: string } | null;
};

export type WalletCheck = {
  items: WalletItem[];
  checked: number;
  /** Mints CoinGecko knows nothing about (not counted as stock tokens). */
  unknown: number;
  sources: string[];
  attribution: "Data by CoinGecko API";
};

/** Pure: the verdict for a held token, given what it claims and the registry's answer. */
export function walletVerdict(c: {
  mint: string;
  name: string;
  officialMints: string[];
  officialIssuerNames: string[];
  claim: "impostor" | "ticker" | "none";
  /** False when the token only borrows an issuer's brand and names no stock. */
  stockMatched: boolean;
}): WalletItem["verdict"] | null {
  if (c.officialMints.includes(c.mint)) return "REAL";
  if (c.claim !== "impostor") return null; // a memecoin that shares a ticker isn't a stock token
  if (!c.stockMatched) {
    // Named after the issuer alone ("xStocks"): it pretends to be the issuer, so it's fake.
    // Names an asset too ("iShares Brazil ETF - Backpack Securities"): CoinGecko's stock list
    // may just not cover it (ETFs aren't in it), so it's unverified, not fake.
    return assetPart(c.name).length >= 3 ? "UNVERIFIED" : "IMPOSTOR";
  }
  return impostorOrUnverified(issuerOf(c.name), c.officialIssuerNames);
}

/** A token name with issuer and wrapper words removed: what asset it says it is. */
export function assetPart(name: string): string {
  return name
    .replace(
      /x ?stocks?|\bstocks?\b|tokeni[sz]ed|securities|backpack|ondo( finance)?|securitize|dinari|robinhood|pre ?stocks?|token/gi,
      "",
    )
    .replace(/[^a-z0-9]+/gi, "")
    .trim();
}

export function cleanMints(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return [
    ...new Set(
      input.filter((m): m is string => typeof m === "string" && MINT.test(m)),
    ),
  ].slice(0, MAX_MINTS);
}

async function names(key: string, mints: string[], sources: Set<string>) {
  const out: Multi["data"] = [];
  for (let i = 0; i < mints.length; i += CHUNK) {
    const part = mints.slice(i, i + CHUNK);
    const { data, source } = await cg<Multi>(
      key,
      `/onchain/networks/solana/tokens/multi/${part.join(",")}`,
    );
    sources.add(source.id);
    out.push(...data.data);
  }
  return out;
}

export function checkWallet(
  env: { COINGECKO_API_KEY: string },
  mints: string[],
): Promise<WalletCheck> {
  const key = env.COINGECKO_API_KEY;
  return memo(`wallet:${[...mints].sort().join(",")}`, 2 * MINUTE, async () => {
    const ctx: Ctx = { key, sources: new Set() };
    const tokens = await names(key, mints, ctx.sources);
    const idx = await stockIndex(key);
    const items: WalletItem[] = [];

    for (const t of tokens) {
      const a = t.attributes;
      const sym = a.symbol.toUpperCase();
      const nameId = idx.byName.get(normaliseName(a.name));
      const bySymbol = await stockForSymbol(ctx, a.symbol).catch(() => null);
      const ids = [
        ...new Set(
          [nameId, bySymbol?.stock.id].filter((x): x is string => Boolean(x)),
        ),
      ];
      const candidates = (
        await Promise.all(ids.map((id) => getStock(key, id).catch(() => null)))
      ).filter((x): x is Stock => x != null);
      // Real if the mint is official for any stock its name or symbol points to
      // (two entries can share a name, e.g. SK Hynix).
      const realStock =
        candidates.find((c) =>
          solanaTokens(c).some((o) => o.solanaMint === a.address),
        ) ?? null;
      const brand = ISSUER_BRAND.test(`${a.name} ${a.symbol}`);
      const listedCoin = Boolean(a.coingecko_coin_id);

      // A name match alone isn't a stock claim (bridged TRX is named "TRON", like Tron Inc):
      // it also needs a symbol built on the ticker, or an issuer's brand.
      const nameStock = candidates.find((c) => c.id === nameId) ?? null;
      const nameMatch =
        nameStock != null && (brand || sym.startsWith(nameStock.ticker));
      const stock: Stock | null =
        realStock ?? bySymbol?.stock ?? (nameMatch ? nameStock : null);
      // With no stock named, only a stock-token look ("xStock", "Tokenized", "Securities") counts,
      // so the ONDO governance token isn't called a fake stock.
      if (!stock && !(STOCK_LOOK.test(`${a.name} ${a.symbol}`) && !listedCoin))
        continue;

      const official = stock ? solanaTokens(stock) : [];
      const claim = claimKind({
        stockMatched: Boolean(stock),
        nameMatch,
        issuerSymbol:
          bySymbol != null &&
          stock?.id === bySymbol.stock.id &&
          sym !== stock.ticker,
        issuerBrand: brand,
        listedCoin,
      });
      const verdict = walletVerdict({
        mint: a.address,
        name: a.name,
        officialMints: official.map((o) => o.solanaMint),
        officialIssuerNames: official.map((o) => o.issuerName),
        claim,
        stockMatched: Boolean(stock),
      });
      if (!verdict) continue;

      const match = official.find((o) => o.solanaMint === a.address);
      const alt = official[0] ?? null;
      const stockName = stock?.name ?? "a stock";
      items.push({
        mint: a.address,
        name: a.name,
        symbol: a.symbol,
        verdict,
        headline:
          verdict === "REAL"
            ? `${match?.issuerName ?? "Issuer"}'s official ${stockName} token`
            : verdict === "UNVERIFIED"
              ? stock
                ? `Claims an issuer CoinGecko lists no ${stockName} token from`
                : "Names an issuer, but CoinGecko lists no such stock token"
              : stock
                ? `Not a real ${stockName} token`
                : "Uses a stock-token issuer's brand but isn't a listed stock token",
        priceUsd:
          a.price_usd != null && Number.isFinite(Number(a.price_usd))
            ? Number(a.price_usd)
            : null,
        stock: stock
          ? { id: stock.id, ticker: stock.ticker, name: stock.name }
          : null,
        official:
          verdict === "REAL" || !alt
            ? null
            : {
                symbol: alt.symbol,
                issuerName: alt.issuerName,
                solanaMint: alt.solanaMint,
              },
      });
    }

    const rank = { IMPOSTOR: 0, UNVERIFIED: 1, REAL: 2 } as const;
    items.sort((x, y) => rank[x.verdict] - rank[y.verdict]);
    return {
      items,
      checked: mints.length,
      unknown: mints.length - tokens.length,
      sources: [...ctx.sources],
      attribution: "Data by CoinGecko API" as const,
    };
  });
}
