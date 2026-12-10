// Buy the REAL tokenized stock: SOL -> official issuer mint via Jupiter.
// Two guards before any transaction is built:
//   1. the mint must be one of the stock's official Solana mints (Coingecko registry)
//   2. the Jupiter fill price must be within MAX_DEVIATION of Coingecko's price
// The proxy returns an unsigned transaction; the user's wallet signs and sends it.

import { HOUR, memo } from "./cache";
import { cg, type CgSource } from "./coingecko";
import { getStock, solanaTokens } from "./registry";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const JUP = "https://lite-api.jup.ag/swap/v1";
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export const MIN_LAMPORTS = 1_000_000; // 0.001 SOL
export const MAX_LAMPORTS = 2_000_000_000; // 2 SOL cap while this is a hackathon build
const MAX_DEVIATION_PCT = 3;
const SLIPPAGE_BPS = 100;

export class BuyError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 409 | 502,
    readonly detail?: unknown,
  ) {
    super(message);
  }
}

type JupQuote = {
  inAmount: string;
  outAmount: string;
  otherAmountThreshold: string;
  priceImpactPct: string;
  routePlan: { swapInfo: { label?: string } }[];
};

type JupSwap = { swapTransaction: string; lastValidBlockHeight: number };

export type BuyQuote = {
  stock: { id: string; ticker: string; name: string };
  token: { coinId: string; symbol: string; issuerName: string; mint: string };
  inSol: number;
  outTokens: number;
  minOutTokens: number;
  priceUsd: { fill: number; coingecko: number; sol: number };
  deviationPct: number;
  priceImpactPct: number;
  route: string[];
  swapTransaction: string;
  lastValidBlockHeight: number;
  sources: string[];
  attribution: "Data by CoinGecko API";
};

async function jup<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new BuyError(`Jupiter ${res.status}: ${(await res.text()).slice(0, 200)}`, 502);
  return (await res.json()) as T;
}

function decimals(apiKey: string, mint: string): Promise<{ decimals: number; source: CgSource }> {
  return memo(`decimals:${mint}`, 24 * HOUR, async () => {
    const r = await cg<{ data: { attributes: { decimals: number } } }>(apiKey, `/onchain/networks/solana/tokens/${mint}`);
    return { decimals: r.data.data.attributes.decimals, source: r.source };
  });
}

export async function buyQuote(
  apiKey: string,
  req: { stockId: unknown; mint: unknown; user: unknown; lamports: unknown },
): Promise<BuyQuote> {
  const { stockId, mint, user } = req;
  const lamports = Number(req.lamports);
  if (typeof stockId !== "string" || typeof mint !== "string" || typeof user !== "string")
    throw new BuyError("send { stockId, mint, user, lamports }", 400);
  if (!BASE58.test(mint) || !BASE58.test(user)) throw new BuyError("invalid address", 400);
  if (!Number.isInteger(lamports) || lamports < MIN_LAMPORTS || lamports > MAX_LAMPORTS)
    throw new BuyError(`amount must be between ${MIN_LAMPORTS / 1e9} and ${MAX_LAMPORTS / 1e9} SOL`, 400);

  // Guard 1: only an official issuer mint for this stock.
  const stock = await getStock(apiKey, stockId);
  const token = solanaTokens(stock).find((t) => t.solanaMint === mint);
  if (!token) throw new BuyError(`Not an official ${stock.name} token. OpenStock only buys the real mint.`, 409);

  const quote = await jup<JupQuote>(
    `${JUP}/quote?inputMint=${SOL_MINT}&outputMint=${mint}&amount=${lamports}` +
      `&slippageBps=${SLIPPAGE_BPS}&restrictIntermediateTokens=true`,
  );
  const [prices, dec] = await Promise.all([
    cg<Record<string, { usd?: number }>>(apiKey, "/simple/price", {
      ids: `solana,${token.coinId}`,
      vs_currencies: "usd",
    }),
    decimals(apiKey, mint),
  ]);
  const solUsd = prices.data.solana?.usd;
  const cgUsd = prices.data[token.coinId]?.usd;
  if (!solUsd || !cgUsd) throw new BuyError("No Coingecko price to check the fill against", 502);

  const inSol = Number(quote.inAmount) / 1e9;
  const outTokens = Number(quote.outAmount) / 10 ** dec.decimals;
  if (!outTokens) throw new BuyError("Jupiter returned no output", 502);
  const fill = (inSol * solUsd) / outTokens;
  const deviationPct = Math.round((fill / cgUsd - 1) * 10_000) / 100;

  // Guard 2: refuse a fill far from Coingecko's price (thin pool, bad route).
  if (Math.abs(deviationPct) > MAX_DEVIATION_PCT)
    throw new BuyError(
      `Fill price $${fill.toFixed(2)} is ${deviationPct}% from Coingecko's $${cgUsd}. Not building this trade.`,
      409,
      { fill, coingecko: cgUsd, deviationPct },
    );

  const swap = await jup<JupSwap>(`${JUP}/swap`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      quoteResponse: quote,
      userPublicKey: user,
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: { priorityLevelWithMaxLamports: { maxLamports: 1_000_000, priorityLevel: "medium" } },
    }),
  });

  return {
    stock: { id: stock.id, ticker: stock.ticker, name: stock.name },
    token: { coinId: token.coinId, symbol: token.symbol, issuerName: token.issuerName, mint },
    inSol,
    outTokens,
    minOutTokens: Number(quote.otherAmountThreshold) / 10 ** dec.decimals,
    priceUsd: { fill: Math.round(fill * 100) / 100, coingecko: cgUsd, sol: solUsd },
    deviationPct,
    priceImpactPct: Math.round(Number(quote.priceImpactPct) * 10_000) / 100,
    route: quote.routePlan.map((r) => r.swapInfo.label ?? "?"),
    swapTransaction: swap.swapTransaction,
    lastValidBlockHeight: swap.lastValidBlockHeight,
    sources: [stock.source.id, prices.source.id, dec.source.id, "jupiter:/swap/v1/quote"],
    attribution: "Data by CoinGecko API",
  };
}
