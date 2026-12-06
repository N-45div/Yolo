// Official stock prices. Coingecko has the tokenized price but not the underlying
// listed stock, so the official close comes from Finnhub, with Yahoo's public
// chart as a fallback when no Finnhub key is set or Finnhub fails.

import { HOUR, MINUTE, memo } from "./cache";
import { etParts, type MarketStatus } from "./calendar";

export type OfficialPrice = {
  /** Official close on market.lastCloseDate. */
  close: number;
  closeDate: string;
  /** Latest regular-session price while Wall Street is open, else null. */
  live: number | null;
  source: { id: string; provider: "finnhub" | "yahoo"; fetchedAt: string };
};

const TICKER = /^[A-Z0-9.\-]{1,10}$/;

type FinnhubQuote = { c: number; pc: number; t: number };

async function fromFinnhub(key: string, ticker: string, market: MarketStatus): Promise<OfficialPrice | null> {
  const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(ticker)}&token=${encodeURIComponent(key)}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) return null;
  const q = (await res.json()) as FinnhubQuote;
  if (!q.t || !q.c) return null;
  const quoteDate = etParts(new Date(q.t * 1000)).date;
  let close: number | null = null;
  if (!market.wallStreetOpen && quoteDate === market.lastCloseDate) close = q.c;
  else if (market.wallStreetOpen && q.pc) close = q.pc;
  if (close === null) return null;
  return {
    close,
    closeDate: market.lastCloseDate,
    live: market.wallStreetOpen ? q.c : null,
    // Never put the key in the source id.
    source: { id: `finnhub:/quote?symbol=${ticker}`, provider: "finnhub", fetchedAt: new Date().toISOString() },
  };
}

type YahooChart = {
  chart: {
    result?: {
      meta: { regularMarketPrice: number };
      timestamp?: number[];
      indicators: { quote: { close: (number | null)[] }[] };
    }[];
  };
};

async function fromYahoo(ticker: string, market: MarketStatus): Promise<OfficialPrice | null> {
  const path = `/v8/finance/chart/${encodeURIComponent(ticker)}?range=10d&interval=1d`;
  const res = await fetch(`https://query1.finance.yahoo.com${path}`, {
    headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (OpenStock proxy)" },
  });
  if (!res.ok) return null;
  const r = ((await res.json()) as YahooChart).chart.result?.[0];
  if (!r?.timestamp) return null;
  const closes = r.indicators.quote[0]?.close ?? [];
  const i = r.timestamp.findIndex((t) => etParts(new Date(t * 1000)).date === market.lastCloseDate);
  const close = i >= 0 ? closes[i] : null;
  if (close == null) return null;
  return {
    close: Math.round(close * 10_000) / 10_000,
    closeDate: market.lastCloseDate,
    live: market.wallStreetOpen ? r.meta.regularMarketPrice : null,
    source: { id: `yahoo:${path}`, provider: "yahoo", fetchedAt: new Date().toISOString() },
  };
}

/** Official close for the last trading session (and the live price while open). */
export function getOfficialPrice(
  finnhubKey: string | undefined,
  ticker: string,
  market: MarketStatus,
): Promise<OfficialPrice | null> {
  if (!TICKER.test(ticker)) return Promise.resolve(null);
  // A settled close never changes; a live quote does.
  const ttl = market.wallStreetOpen ? MINUTE : 6 * HOUR;
  return memo(`ref:${ticker}:${market.lastCloseDate}:${market.wallStreetOpen}`, ttl, async () => {
    if (finnhubKey) {
      const f = await fromFinnhub(finnhubKey, ticker, market).catch(() => null);
      if (f) return f;
    }
    return fromYahoo(ticker, market).catch(() => null);
  });
}
