// Stock registry built from Coingecko's RWA endpoints.
// For each real stock it lists every issuer's token and its Solana mint.
// This is the allowlist Second Look uses to tell real tokens from impostors.

import { HOUR, memo } from "./cache";
import { cg, type CgSource } from "./coingecko";

export type IssuerToken = {
  coinId: string;
  symbol: string;
  name: string;
  issuerId: string;
  issuerName: string;
  solanaMint: string | null;
};

export type Stock = {
  id: string;
  ticker: string;
  name: string;
  image: string | null;
  tokens: IssuerToken[];
  source: CgSource;
};

export type StockSummary = {
  id: string;
  ticker: string;
  name: string;
  image: string | null;
  tokenizedPriceUsd: number | null;
  tokenizedVolume24hUsd: number | null;
};

type RwaMarketRow = {
  id: string;
  symbol: string;
  name: string;
  asset_type: string;
  image?: string;
  tokenized_market_data?: { current_price?: number; total_volume?: number };
};

type RwaDetail = {
  id: string;
  symbol: string;
  name: string;
  image?: { small?: string; large?: string };
  tokens?: {
    id: string;
    symbol: string;
    name: string;
    platforms?: Record<string, string>;
    issuer_details?: { id: string; name: string };
  }[];
};

const PER_PAGE = 250;
const MAX_PAGES = 8;
export const STOCK_ID = /^[a-z0-9-]{1,80}$/;

/** Every tokenized stock Coingecko tracks, sorted by tokenized volume. */
export function listStocks(apiKey: string): Promise<{ stocks: StockSummary[]; sources: CgSource[] }> {
  return memo("registry:list", HOUR, async () => {
    const rows: RwaMarketRow[] = [];
    const sources: CgSource[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const { data, source } = await cg<RwaMarketRow[]>(apiKey, "/rwas/markets", {
        asset_type: "stock",
        per_page: String(PER_PAGE),
        page: String(page),
      });
      rows.push(...data);
      sources.push(source);
      if (data.length < PER_PAGE) break;
    }
    const stocks = rows
      .filter((r) => r.asset_type === "stock")
      .map<StockSummary>((r) => ({
        id: r.id,
        ticker: r.symbol.toUpperCase(),
        name: r.name,
        image: r.image ?? null,
        tokenizedPriceUsd: r.tokenized_market_data?.current_price ?? null,
        tokenizedVolume24hUsd: r.tokenized_market_data?.total_volume ?? null,
      }))
      .sort((a, b) => (b.tokenizedVolume24hUsd ?? 0) - (a.tokenizedVolume24hUsd ?? 0));
    return { stocks, sources };
  });
}

/** One stock with all of its issuer tokens. Throws UpstreamError(404) for unknown ids. */
export function getStock(apiKey: string, id: string): Promise<Stock> {
  if (!STOCK_ID.test(id)) throw new Error(`Invalid stock id: ${id}`);
  return memo(`registry:stock:${id}`, HOUR, async () => {
    const { data, source } = await cg<RwaDetail>(apiKey, `/rwas/${id}`, { tokens: "true" });
    return {
      id: data.id,
      ticker: data.symbol.toUpperCase(),
      name: data.name,
      image: data.image?.small ?? data.image?.large ?? null,
      tokens: (data.tokens ?? []).map((t) => ({
        coinId: t.id,
        symbol: t.symbol.toUpperCase(),
        name: t.name,
        issuerId: t.issuer_details?.id ?? "unknown",
        issuerName: t.issuer_details?.name ?? "Unknown issuer",
        solanaMint: t.platforms?.solana ?? null,
      })),
      source,
    };
  });
}

export function solanaTokens(stock: Stock): (IssuerToken & { solanaMint: string })[] {
  return stock.tokens.filter((t): t is IssuerToken & { solanaMint: string } => Boolean(t.solanaMint));
}
