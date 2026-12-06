// Live gap: where onchain prices a stock while Wall Street is shut.
//
//   gap     = tokenNow / tokenAtLastClose - 1
//   implied = officialClose * (1 + gap)
//
// Comparing the token with itself cancels issuer quirks such as the xStocks
// dividend multiplier. This is a reading of the onchain market, not a forecast.

import { DAY, MINUTE, memo } from "./cache";
import { marketStatus } from "./calendar";
import { cg, type CgSource } from "./coingecko";
import { getOfficialPrice, type OfficialPrice } from "./reference";
import { getStock, solanaTokens, type IssuerToken } from "./registry";

export const MIN_LIQUIDITY_USD = 100_000;

export type Liquidity = {
  reserveUsd: number;
  volume24hUsd: number;
  buys24h: number;
  sells24h: number;
  poolCount: number;
  topPool: { address: string; name: string; dex: string; reserveUsd: number } | null;
  source: CgSource;
};

type PoolsResponse = {
  data: {
    attributes: {
      name: string;
      address: string;
      reserve_in_usd: string | null;
      volume_usd?: { h24?: string };
      transactions?: { h24?: { buys?: number; sells?: number } };
    };
    relationships?: { dex?: { data?: { id: string } } };
  }[];
};

const num = (v: string | number | null | undefined) => (v == null ? 0 : Number(v) || 0);

export function getLiquidity(apiKey: string, mint: string): Promise<Liquidity> {
  return memo(`liq:${mint}`, 5 * MINUTE, async () => {
    const { data, source } = await cg<PoolsResponse>(apiKey, `/onchain/networks/solana/tokens/${mint}/pools`);
    const pools = data.data.map((p) => ({
      address: p.attributes.address,
      name: p.attributes.name,
      dex: p.relationships?.dex?.data?.id ?? "unknown",
      reserveUsd: num(p.attributes.reserve_in_usd),
      volume24hUsd: num(p.attributes.volume_usd?.h24),
      buys: p.attributes.transactions?.h24?.buys ?? 0,
      sells: p.attributes.transactions?.h24?.sells ?? 0,
    }));
    pools.sort((a, b) => b.reserveUsd - a.reserveUsd);
    const top = pools[0];
    return {
      reserveUsd: Math.round(pools.reduce((s, p) => s + p.reserveUsd, 0)),
      volume24hUsd: Math.round(pools.reduce((s, p) => s + p.volume24hUsd, 0)),
      buys24h: pools.reduce((s, p) => s + p.buys, 0),
      sells24h: pools.reduce((s, p) => s + p.sells, 0),
      poolCount: pools.length,
      topPool: top ? { address: top.address, name: top.name, dex: top.dex, reserveUsd: Math.round(top.reserveUsd) } : null,
      source,
    };
  });
}

type SimplePrice = Record<string, { usd?: number; last_updated_at?: number }>;

function tokenNow(apiKey: string, coinId: string) {
  return memo(`now:${coinId}`, MINUTE, async () => {
    const { data, source } = await cg<SimplePrice>(apiKey, "/simple/price", {
      ids: coinId,
      vs_currencies: "usd",
      include_last_updated_at: "true",
    });
    const row = data[coinId];
    if (row?.usd == null) return null;
    return { price: row.usd, at: new Date((row.last_updated_at ?? Date.now() / 1000) * 1000).toISOString(), source };
  });
}

type ChartRange = { prices: [number, number][] };

/** Token price at the official close: last point in [close-30m, close+5m]. */
function tokenAtClose(apiKey: string, coinId: string, close: Date) {
  const closeS = Math.floor(close.getTime() / 1000);
  return memo(`atclose:${coinId}:${closeS}`, DAY, async () => {
    const { data, source } = await cg<ChartRange>(apiKey, `/coins/${coinId}/market_chart/range`, {
      vs_currency: "usd",
      from: String(closeS - 1800),
      to: String(closeS + 300),
    });
    const pts = data.prices.filter(([t]) => t <= (closeS + 300) * 1000);
    const last = pts[pts.length - 1];
    if (!last) return null;
    return { price: last[1], at: new Date(last[0]).toISOString(), source };
  });
}

export type TokenView = IssuerToken & { solanaMint: string; liquidity: Liquidity | null };

export type StockGap = {
  id: string;
  ticker: string;
  name: string;
  image: string | null;
  market: { wallStreetOpen: boolean; lastClose: string; lastCloseDate: string; nextOpen: string };
  /** The issuer token the gap is read from: the one with the deepest Solana liquidity. */
  primary: TokenView | null;
  tokens: TokenView[];
  official: OfficialPrice | null;
  token: { now: number; nowAt: string; atClose: number; atCloseAt: string } | null;
  gapPct: number | null;
  impliedStockPrice: number | null;
  /** While Wall Street is open: token vs live stock price, after removing the issuer multiplier. */
  livePremiumPct: number | null;
  lowLiquidity: boolean;
  reasons: string[];
  sources: string[];
  attribution: "Data by CoinGecko API";
};

const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;

export async function getStockGap(env: { COINGECKO_API_KEY: string; FINNHUB_API_KEY?: string }, id: string): Promise<StockGap> {
  const key = env.COINGECKO_API_KEY;
  const market = marketStatus();
  const stock = await getStock(key, id);
  const sources = [stock.source.id];
  const reasons: string[] = [];

  const tokens: TokenView[] = await Promise.all(
    solanaTokens(stock).map(async (t) => ({
      ...t,
      liquidity: await getLiquidity(key, t.solanaMint).catch(() => null),
    })),
  );
  for (const t of tokens) if (t.liquidity) sources.push(t.liquidity.source.id);
  tokens.sort((a, b) => (b.liquidity?.reserveUsd ?? 0) - (a.liquidity?.reserveUsd ?? 0));
  const primary = tokens[0] ?? null;

  const base = {
    id: stock.id,
    ticker: stock.ticker,
    name: stock.name,
    image: stock.image,
    market: {
      wallStreetOpen: market.wallStreetOpen,
      lastClose: market.lastClose.toISOString(),
      lastCloseDate: market.lastCloseDate,
      nextOpen: market.nextOpen.toISOString(),
    },
    primary,
    tokens,
    attribution: "Data by CoinGecko API" as const,
  };
  const empty = { official: null, token: null, gapPct: null, impliedStockPrice: null, livePremiumPct: null };

  if (!primary) {
    reasons.push("No Solana token for this stock.");
    return { ...base, ...empty, lowLiquidity: true, reasons, sources };
  }

  const reserve = primary.liquidity?.reserveUsd ?? 0;
  const lowLiquidity = reserve < MIN_LIQUIDITY_USD;
  if (lowLiquidity) {
    reasons.push(`Deepest Solana liquidity is $${reserve.toLocaleString("en-US")}, below $${MIN_LIQUIDITY_USD.toLocaleString("en-US")}; gap hidden.`);
  }

  const [now, atClose, official] = await Promise.all([
    tokenNow(key, primary.coinId).catch(() => null),
    tokenAtClose(key, primary.coinId, market.lastClose).catch(() => null),
    getOfficialPrice(env.FINNHUB_API_KEY, stock.ticker, market),
  ]);
  if (now) sources.push(now.source.id);
  if (atClose) sources.push(atClose.source.id);
  if (official) sources.push(official.source.id);
  if (!now) reasons.push("No current token price.");
  if (!atClose) reasons.push("No token price at the last close.");
  if (!official) reasons.push("Official close unavailable.");

  const token = now && atClose ? { now: now.price, nowAt: now.at, atClose: atClose.price, atCloseAt: atClose.at } : null;

  let gapPct: number | null = null;
  let impliedStockPrice: number | null = null;
  let livePremiumPct: number | null = null;
  if (token && !lowLiquidity) {
    const gap = token.now / token.atClose - 1;
    gapPct = round(gap * 100, 2);
    if (official) {
      impliedStockPrice = round(official.close * (1 + gap), 2);
      if (official.live != null) {
        const multiplier = token.atClose / official.close;
        livePremiumPct = round((token.now / multiplier / official.live - 1) * 100, 2);
      }
    }
  }

  return { ...base, official, token, gapPct, impliedStockPrice, livePremiumPct, lowLiquidity, reasons, sources };
}
