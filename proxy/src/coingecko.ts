// Server-side Coingecko client. The API key lives only here (Worker secret), never in the APK.

const BASE = "https://pro-api.coingecko.com/api/v3";

// Only these path patterns may be called. Anything else is rejected,
// so the proxy can't be abused as an open relay to the whole API.
const ALLOWED: RegExp[] = [
  /^\/ping$/,
  /^\/simple\/price$/,
  /^\/rwas\/(list|markets)$/,
  /^\/rwas\/[a-z0-9-]+(\/tickers|\/market_chart)?$/,
  /^\/rwas\/issuers\/(list|[a-z0-9-]+)$/,
  /^\/news$/,
  /^\/insights$/,
  /^\/onchain\/networks\/solana\/tokens\/[1-9A-HJ-NP-Za-km-z]{32,44}(\/info|\/pools|\/top_holders|\/trades)?$/,
  /^\/onchain\/networks\/solana\/tokens\/multi\/[1-9A-HJ-NP-Za-km-z,]+$/,
  /^\/onchain\/simple\/networks\/solana\/token_price\/[1-9A-HJ-NP-Za-km-z,]+$/,
  /^\/onchain\/networks\/solana\/pools\/[1-9A-HJ-NP-Za-km-z]{32,44}(\/trades|\/ohlcv\/(day|hour|minute))?$/,
  /^\/onchain\/search\/pools$/,
  /^\/search$/,
  /^\/coins\/[a-z0-9-]+\/market_chart\/range$/,
];

export function isAllowed(path: string): boolean {
  return ALLOWED.some((re) => re.test(path));
}

export type CgSource = { id: string; path: string; fetchedAt: string };

export class UpstreamError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function cg<T = unknown>(
  apiKey: string,
  path: string,
  params: Record<string, string> = {},
  cacheTtl = 60,
): Promise<{ data: T; source: CgSource }> {
  if (!isAllowed(path)) throw new Error(`Path not allowed: ${path}`);
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString(), {
    headers: { accept: "application/json", "x-cg-pro-api-key": apiKey },
    // Cloudflare edge cache; ignored by Node.
    cf: { cacheTtl, cacheEverything: true },
  } as RequestInit);

  if (!res.ok) {
    throw new UpstreamError(`Coingecko ${res.status} on ${path}`, res.status);
  }
  const data = (await res.json()) as T;
  return {
    data,
    source: {
      id: url.search ? `cg:${path}${url.search}` : `cg:${path}`,
      path,
      fetchedAt: new Date().toISOString(),
    },
  };
}
