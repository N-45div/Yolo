// "Today": where onchain trading prices the most-traded stocks right now.
// When Wall Street is closed this is the only live price for those stocks, so
// after a crash or a big headline it shows how the market is pricing them.
// Only stocks with real Solana liquidity are listed; each row opens a verdict.

import { MINUTE, memo } from "./cache";
import { getStockGap, type StockGap } from "./gap";
import { listStocks } from "./registry";

const CANDIDATES = 25; // most-traded tokenized stocks to check
/** Stocks per part. A Worker call may make 50 outbound requests and each stock takes ~4,
 * so the app fetches /today?part=0..4 in parallel and merges them. */
export const PART_SIZE = 5;
const CONCURRENCY = 5;
const LIMIT = 12;

export type TodayRow = {
  id: string;
  ticker: string;
  name: string;
  image: string | null;
  symbol: string;
  issuerName: string;
  mint: string;
  liquidityUsd: number;
  officialClose: number | null;
  impliedStockPrice: number | null;
  gapPct: number;
  livePremiumPct: number | null;
};

export type Today = {
  market: StockGap["market"] | null;
  rows: TodayRow[];
  checked: number;
  generatedAt: string;
  sources: string[];
  attribution: "Data by CoinGecko API";
};

async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

export function getToday(
  env: { COINGECKO_API_KEY: string; FINNHUB_API_KEY?: string },
  part?: number,
): Promise<Today> {
  return memo(`today:${part ?? "all"}`, 5 * MINUTE, async () => {
    const { stocks, sources: listSources } = await listStocks(env.COINGECKO_API_KEY);
    const picked =
      part == null ? stocks.slice(0, CANDIDATES) : stocks.slice(part * PART_SIZE, Math.min((part + 1) * PART_SIZE, CANDIDATES));
    const gaps = await mapLimit(picked, CONCURRENCY, (s) =>
      getStockGap(env, s.id).catch(() => null),
    );
    const ok = gaps.filter((g): g is StockGap => Boolean(g));
    const sources = new Set(listSources.map((s) => s.id));
    for (const g of ok) for (const s of g.sources) sources.add(s);

    const rows: TodayRow[] = ok
      .filter((g) => g.gapPct != null && !g.lowLiquidity && g.primary)
      .map((g) => ({
        id: g.id,
        ticker: g.ticker,
        name: g.name,
        image: g.image,
        symbol: g.primary!.symbol,
        issuerName: g.primary!.issuerName,
        mint: g.primary!.solanaMint,
        liquidityUsd: Math.round(g.primary!.liquidity?.reserveUsd ?? 0),
        officialClose: g.official?.close ?? null,
        impliedStockPrice: g.impliedStockPrice,
        gapPct: g.gapPct!,
        livePremiumPct: g.livePremiumPct,
      }))
      .sort((a, b) => Math.abs(b.gapPct) - Math.abs(a.gapPct))
      .slice(0, LIMIT);

    return {
      market: ok[0]?.market ?? null,
      rows,
      checked: ok.length,
      generatedAt: new Date().toISOString(),
      sources: [...sources],
      attribution: "Data by CoinGecko API" as const,
    };
  });
}
