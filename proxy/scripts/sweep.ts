// Evidence sweep: how many fake tokens imitate the most-traded tokenized stocks
// on Solana, and does Second Look flag them?
//
// For each stock it searches CoinGecko's Solana pools by ticker, issuer symbols
// (NVDAX, NVDAON...) and name, keeps every non-official token whose name or
// symbol matches the stock, and runs the same Second Look check the app uses.
//
//   npx tsx scripts/sweep.ts [stocks=50]
// Writes docs/evidence/fake-sweep.json and fake-sweep.md (repo root).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cg } from "../src/coingecko";
import { normaliseName } from "../src/parse";
import { getStock, listStocks, solanaTokens, type Stock } from "../src/registry";
import { secondLook } from "../src/secondlook";

const env: Record<string, string> = {};
for (const line of readFileSync(".dev.vars", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const KEY = env.COINGECKO_API_KEY;
if (!KEY) throw new Error("COINGECKO_API_KEY missing in .dev.vars");

const STOCKS = Number(process.argv[2] ?? 50);
const QUOTES = new Set([
  "So11111111111111111111111111111111111111112",
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
]);

type Pool = {
  attributes: { reserve_in_usd?: string };
  relationships: { base_token: { data: { id: string } }; quote_token: { data: { id: string } } };
};
type Search = { data: Pool[]; included?: { id: string; attributes: { address: string; name: string; symbol: string } }[] };

type Candidate = { mint: string; name: string; symbol: string; reserveUsd: number };
type Row = {
  id: string;
  ticker: string;
  name: string;
  official: { issuer: string; symbol: string; mint: string }[];
  candidates: (Candidate & { verdict: string; headline: string; holders: number | null; warnings: string[] })[];
};

async function candidates(stock: Stock, officialMints: Set<string>): Promise<Candidate[]> {
  const queries = new Set([stock.ticker, stock.name, ...stock.tokens.map((t) => t.symbol)]);
  const name = normaliseName(stock.name);
  const symbols = new Set([stock.ticker.toUpperCase(), ...stock.tokens.map((t) => t.symbol.toUpperCase())]);
  const found = new Map<string, Candidate>();
  for (const query of [...queries].slice(0, 6)) {
    const r = await cg<Search>(KEY, "/onchain/search/pools", {
      query,
      network: "solana",
      include: "base_token,quote_token",
    }).catch(() => null);
    if (!r) continue;
    const reserve = new Map<string, number>();
    for (const p of r.data.data)
      for (const side of [p.relationships.base_token, p.relationships.quote_token])
        reserve.set(side.data.id, (reserve.get(side.data.id) ?? 0) + Number(p.attributes.reserve_in_usd ?? 0));
    for (const t of r.data.included ?? []) {
      const a = t.attributes;
      if (officialMints.has(a.address) || QUOTES.has(a.address)) continue;
      if (normaliseName(a.name) !== name && !symbols.has(a.symbol.toUpperCase())) continue;
      found.set(a.address, { mint: a.address, name: a.name, symbol: a.symbol, reserveUsd: Math.round(reserve.get(t.id) ?? 0) });
    }
  }
  return [...found.values()];
}

async function main() {
  const { stocks } = await listStocks(KEY);
  const rows: Row[] = [];
  for (const s of stocks.slice(0, STOCKS)) {
    const stock = await getStock(KEY, s.id);
    const official = solanaTokens(stock);
    if (!official.length) continue;
    const cands = await candidates(stock, new Set(official.map((t) => t.solanaMint)));
    const checked: Row["candidates"] = [];
    for (const c of cands) {
      const look = await secondLook(KEY, c.mint).catch(() => null);
      const f = look?.findings[0];
      checked.push({
        ...c,
        verdict: f?.verdict ?? "ERROR",
        headline: f?.headline ?? "",
        holders: f?.safety?.holders ?? null,
        warnings: f?.safety?.warnings ?? [],
      });
    }
    rows.push({
      id: stock.id,
      ticker: stock.ticker,
      name: stock.name,
      official: official.map((t) => ({ issuer: t.issuerName, symbol: t.symbol, mint: t.solanaMint })),
      candidates: checked,
    });
    const imp = checked.filter((c) => c.verdict === "IMPOSTOR").length;
    console.log(`${stock.ticker.padEnd(6)} official ${official.length}  lookalikes ${checked.length}  impostors ${imp}`);
  }

  const all = rows.flatMap((r) => r.candidates.map((c) => ({ ...c, ticker: r.ticker })));
  const impostors = all.filter((c) => c.verdict === "IMPOSTOR");
  const unverified = all.filter((c) => c.verdict === "UNVERIFIED");
  const squatters = all.filter((c) => c.verdict === "NOT_A_STOCK");
  const real = all.filter((c) => c.verdict === "REAL");
  const summary = {
    runAt: new Date().toISOString(),
    stocksChecked: rows.length,
    officialMints: rows.reduce((n, r) => n + r.official.length, 0),
    lookalikes: all.length,
    impostors: impostors.length,
    unverified: unverified.length,
    tickerSquatters: squatters.length,
    wronglyCalledReal: real.length,
    stocksWithImpostors: rows.filter((r) => r.candidates.some((c) => c.verdict === "IMPOSTOR")).length,
    impostorHolders: impostors.reduce((n, c) => n + (c.holders ?? 0), 0),
  };

  const root = "../docs/evidence";
  if (!existsSync(root)) mkdirSync(root, { recursive: true });
  writeFileSync(`${root}/fake-sweep.json`, JSON.stringify({ summary, rows }, null, 2));

  const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
  const md = [
    "# Fake stock-token sweep",
    "",
    `Run ${summary.runAt} with \`proxy/scripts/sweep.ts\`. Data by CoinGecko API.`,
    "",
    `For the ${summary.stocksChecked} most-traded tokenized stocks with an official Solana mint, we searched CoinGecko's Solana pools by ticker, issuer symbol and name, kept every token that is not an official issuer mint but uses the stock's name or symbol, and ran it through Second Look.`,
    "",
    "| | Count |",
    "|---|---|",
    `| Official issuer mints | ${summary.officialMints} |`,
    `| Look-alike tokens found | ${summary.lookalikes} |`,
    `| Flagged IMPOSTOR (claims the stock's name, an issuer symbol or an issuer brand) | ${summary.impostors} |`,
    `| Unverified (names an issuer with no listed token for this stock, e.g. Backpack) | ${summary.unverified} |`,
    `| Ticker squatters (only share the plain ticker; shown as "not a stock") | ${summary.tickerSquatters} |`,
    `| Look-alikes wrongly called REAL | ${summary.wronglyCalledReal} |`,
    `| Stocks with at least one impostor | ${summary.stocksWithImpostors} |`,
    `| Holders of impostors, added up per token (a wallet holding two counts twice) | ${summary.impostorHolders.toLocaleString("en-US")} |`,
    "",
    "Liquidity below is CoinGecko's pool reserve. Fakes are often paired with another worthless token, so a fake's reported liquidity can be huge and meaningless; holder counts are the better signal.",
    "",
    "## Impostors",
    "",
    "| Stock | Token | Mint | Liquidity | Holders | Verdict |",
    "|---|---|---|---|---|---|",
    ...impostors
      .sort((a, b) => b.reserveUsd - a.reserveUsd)
      .map((c) => `| ${c.ticker} | ${c.name} (${c.symbol}) | \`${c.mint}\` | ${usd(c.reserveUsd)} | ${c.holders ?? "?"} | ${c.headline.replace(/\|/g, "/")} |`),
    "",
    "## Unverified",
    "",
    "| Stock | Token | Mint | Liquidity | Holders |",
    "|---|---|---|---|---|",
    ...unverified
      .sort((a, b) => (b.holders ?? 0) - (a.holders ?? 0))
      .map((c) => `| ${c.ticker} | ${c.name} (${c.symbol}) | \`${c.mint}\` | ${usd(c.reserveUsd)} | ${c.holders ?? "?"} |`),
    "",
    "## Ticker squatters",
    "",
    "| Stock | Token | Mint | Liquidity |",
    "|---|---|---|---|",
    ...squatters
      .sort((a, b) => b.reserveUsd - a.reserveUsd)
      .map((c) => `| ${c.ticker} | ${c.name} (${c.symbol}) | \`${c.mint}\` | ${usd(c.reserveUsd)} |`),
    "",
  ].join("\n");
  writeFileSync(`${root}/fake-sweep.md`, md);
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
