// Price chart for a stock's official token, in the stock's own dollars.
// The token's hourly prices come from its deepest Solana pool (CoinGecko onchain
// OHLCV) and are scaled by the official close / token-at-close ratio, so the line
// reads as "where onchain trading prices the stock". The official close is drawn
// as a reference line: the gap between them is the point of the chart.

import { MINUTE, memo } from "./cache";
import { cg } from "./coingecko";
import { getStockGap } from "./gap";

export type ChartPoint = { t: number; price: number };
export type StockChart = {
  id: string;
  ticker: string;
  symbol: string;
  issuerName: string;
  /** Hourly points, oldest first, in the stock's dollars. */
  points: ChartPoint[];
  officialClose: number | null;
  closeAt: string;
  pool: { address: string; name: string } | null;
  sources: string[];
  attribution: "Data by CoinGecko API";
};

type Ohlcv = { data: { attributes: { ohlcv_list: [number, number, number, number, number, number][] } } };

const HOURS = 48;

export function getStockChart(env: { COINGECKO_API_KEY: string; FINNHUB_API_KEY?: string }, id: string): Promise<StockChart> {
  return memo(`chart:${id}`, 5 * MINUTE, async () => {
    const gap = await getStockGap(env, id);
    const base = {
      id: gap.id,
      ticker: gap.ticker,
      symbol: gap.primary?.symbol ?? gap.ticker,
      issuerName: gap.primary?.issuerName ?? "",
      officialClose: gap.official?.close ?? null,
      closeAt: gap.market.lastClose,
      attribution: "Data by CoinGecko API" as const,
    };
    const pool = gap.primary?.liquidity?.topPool;
    if (!pool || !gap.primary) return { ...base, points: [], pool: null, sources: gap.sources };

    const { data, source } = await cg<Ohlcv>(env.COINGECKO_API_KEY, `/onchain/networks/solana/pools/${pool.address}/ohlcv/hour`, {
      aggregate: "1",
      limit: String(HOURS),
      currency: "usd",
      token: gap.primary.solanaMint,
    });
    // Without a close and the token's price at that close, show raw token dollars.
    const scale = gap.official && gap.token ? gap.official.close / gap.token.atClose : 1;
    const points = data.data.attributes.ohlcv_list
      .map(([t, , , , close]) => ({ t: t * 1000, price: Math.round(close * scale * 100) / 100 }))
      .filter((p) => Number.isFinite(p.price) && p.price > 0)
      .sort((a, b) => a.t - b.t);
    return { ...base, points, pool: { address: pool.address, name: pool.name }, sources: [...gap.sources, source.id] };
  });
}
