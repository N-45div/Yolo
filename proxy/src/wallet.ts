// "Check my wallet": which stock tokens in a wallet are real, fake or unverified.
// The app reads its own token accounts from Solana and sends only the mints (never
// the wallet address). We name them with CoinGecko's onchain multi-token endpoint
// (up to 30 per call) and check only the tokens that claim to be a stock, using the
// same rules as a single check (secondlook.ts), so a scan costs a few requests.

import { MINUTE, memo } from "./cache";
import { cg } from "./coingecko";
import { solanaTokens } from "./registry";
import { classify, type Ctx, type Verdict } from "./secondlook";

export const MAX_MINTS = 150;
const CHUNK = 30;
const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

type Multi = {
  data: {
    attributes: {
      address: string;
      name: string;
      symbol: string;
      price_usd: string | null;
      total_reserve_in_usd?: string | null;
      volume_usd?: { h24?: string | null };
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
  reserveUsd: number | null;
  volume24hUsd: number | null;
  stock: { id: string; ticker: string; name: string } | null;
  /** For a fake or unverified token: an official one to hold instead. */
  official: { symbol: string; issuerName: string; solanaMint: string } | null;
};

export type WalletCheck = {
  items: WalletItem[];
  checked: number;
  /** Mints CoinGecko knows nothing about (not counted as stock tokens). */
  unknown: number;
  /** Tokens whose registry lookup failed. Reported, so a failed check never looks like a clean one. */
  failed: number;
  sources: string[];
  attribution: "Data by CoinGecko API";
};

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
    const items: WalletItem[] = [];
    let failed = 0;

    for (const t of tokens) {
      const a = t.attributes;
      const judged = await classify(ctx, {
        mint: a.address,
        name: a.name,
        symbol: a.symbol,
        coinId: a.coingecko_coin_id,
      }).catch(() => null);
      if (!judged) {
        failed++;
        continue;
      }
      const { verdict, stock } = judged;
      if (verdict === "NOT_A_STOCK") continue;
      const official = stock ? solanaTokens(stock) : [];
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
        reserveUsd:
          a.total_reserve_in_usd != null && Number.isFinite(Number(a.total_reserve_in_usd))
            ? Math.round(Number(a.total_reserve_in_usd))
            : null,
        volume24hUsd:
          a.volume_usd?.h24 != null && Number.isFinite(Number(a.volume_usd.h24))
            ? Math.round(Number(a.volume_usd.h24))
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
      failed,
      sources: [...ctx.sources],
      attribution: "Data by CoinGecko API" as const,
    };
  });
}
