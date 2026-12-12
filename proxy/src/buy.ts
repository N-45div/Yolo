// Buy the REAL tokenized stock: SOL or USDC -> official issuer mint via Jupiter.
// Two guards before any transaction is built:
//   1. the mint must be one of the stock's official Solana mints (CoinGecko registry)
//   2. the Jupiter fill price must be within MAX_DEVIATION of CoinGecko's price
// The proxy returns an unsigned transaction; the user's wallet signs and sends it.

import { HOUR, memo } from "./cache";
import { cg, type CgSource } from "./coingecko";
import { getStock, solanaTokens, STOCK_ID } from "./registry";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

// What the user pays with. In a falling market many users hold USDC, not SOL.
export const PAY = {
  SOL: { mint: SOL_MINT, decimals: 9, coinId: "solana", min: 0.001, max: 2 },
  USDC: { mint: USDC_MINT, decimals: 6, coinId: "usd-coin", min: 1, max: 250 },
} as const;
export type Pay = keyof typeof PAY;
const JUP = "https://lite-api.jup.ag/swap/v1";
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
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
  pay: Pay;
  inAmount: number;
  /** Kept for older app builds: the SOL amount when paying with SOL. */
  inSol: number;
  outTokens: number;
  minOutTokens: number;
  priceUsd: { fill: number; coingecko: number; payToken: number };
  deviationPct: number;
  priceImpactPct: number;
  route: string[];
  swapTransaction: string;
  lastValidBlockHeight: number;
  sources: string[];
  attribution: "Data by CoinGecko API";
};

/** Jupiter's reason in plain words. Its raw answer goes in `detail`, never on the screen. */
export function jupiterError(status: number, body: string): BuyError {
  const detail = { jupiterStatus: status, body: body.slice(0, 200) };
  return /NO_ROUTES_FOUND|COULD_NOT_FIND_ANY_ROUTE|TOKEN_NOT_TRADABLE/.test(body)
    ? new BuyError("Jupiter can't find a trade for this amount right now. The token may have too little liquidity.", 409, detail)
    : new BuyError("Jupiter didn't answer properly. Nothing was sent. Try again in a moment.", 502, detail);
}

async function jup<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw jupiterError(res.status, await res.text());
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
  req: { stockId: unknown; mint: unknown; user: unknown; pay?: unknown; amount?: unknown; lamports?: unknown },
): Promise<BuyQuote> {
  const { stockId, mint, user } = req;
  const payKey: Pay = req.pay === "USDC" ? "USDC" : "SOL";
  const pay = PAY[payKey];
  const amount = req.amount != null ? Number(req.amount) : Number(req.lamports) / 1e9;
  if (typeof stockId !== "string" || typeof mint !== "string" || typeof user !== "string")
    throw new BuyError("send { stockId, mint, user, pay, amount }", 400);
  if (!STOCK_ID.test(stockId)) throw new BuyError("invalid stockId", 400);
  if (!BASE58.test(mint) || !BASE58.test(user)) throw new BuyError("invalid address", 400);
  if (!Number.isFinite(amount) || amount < pay.min || amount > pay.max)
    throw new BuyError(`amount must be between ${pay.min} and ${pay.max} ${payKey}`, 400);
  const atoms = Math.round(amount * 10 ** pay.decimals);

  // Guard 1: only an official issuer mint for this stock.
  const stock = await getStock(apiKey, stockId);
  const token = solanaTokens(stock).find((t) => t.solanaMint === mint);
  if (!token) throw new BuyError(`Not an official ${stock.name} token. Yolo only buys the real mint.`, 409);

  const quote = await jup<JupQuote>(
    `${JUP}/quote?inputMint=${pay.mint}&outputMint=${mint}&amount=${atoms}` +
      `&slippageBps=${SLIPPAGE_BPS}&restrictIntermediateTokens=true`,
  );
  const [prices, dec] = await Promise.all([
    cg<Record<string, { usd?: number }>>(apiKey, "/simple/price", {
      ids: `${pay.coinId},${token.coinId}`,
      vs_currencies: "usd",
    }),
    decimals(apiKey, mint),
  ]);
  const payUsd = prices.data[pay.coinId]?.usd;
  const cgUsd = prices.data[token.coinId]?.usd;
  if (!payUsd || !cgUsd) throw new BuyError("No CoinGecko price to check the fill against", 502);

  const inAmount = Number(quote.inAmount) / 10 ** pay.decimals;
  const outTokens = Number(quote.outAmount) / 10 ** dec.decimals;
  if (!outTokens) throw new BuyError("Jupiter returned no output", 502);
  const fill = (inAmount * payUsd) / outTokens;
  // Guard on the worst case the user can get (slippage included), not just the expected fill.
  const worstFill = (inAmount * payUsd) / (Number(quote.otherAmountThreshold) / 10 ** dec.decimals);
  const deviationPct = Math.round((fill / cgUsd - 1) * 10_000) / 100;

  // Guard 2: refuse a fill far from CoinGecko's price (thin pool, bad route).
  const worstDeviationPct = Math.round((worstFill / cgUsd - 1) * 10_000) / 100;
  if (Math.abs(deviationPct) > MAX_DEVIATION_PCT || worstDeviationPct > MAX_DEVIATION_PCT)
    throw new BuyError(
      `Fill price $${fill.toFixed(2)} is ${deviationPct}% from CoinGecko's $${cgUsd}. Not building this trade.`,
      409,
      { fill, worstFill, coingecko: cgUsd, deviationPct, worstDeviationPct },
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
    pay: payKey,
    inAmount,
    inSol: payKey === "SOL" ? inAmount : 0,
    outTokens,
    minOutTokens: Number(quote.otherAmountThreshold) / 10 ** dec.decimals,
    priceUsd: { fill: Math.round(fill * 100) / 100, coingecko: cgUsd, payToken: payUsd },
    deviationPct,
    priceImpactPct: Math.round(Number(quote.priceImpactPct) * 10_000) / 100,
    route: quote.routePlan.map((r) => r.swapInfo.label ?? "?"),
    swapTransaction: swap.swapTransaction,
    lastValidBlockHeight: swap.lastValidBlockHeight,
    sources: [stock.source.id, prices.source.id, dec.source.id, "jupiter:/swap/v1/quote"],
    attribution: "Data by CoinGecko API",
  };
}
