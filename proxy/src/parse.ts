// Second Look input parser: turns whatever the user shared (a tweet, a link, a
// pasted address, "buy $TSLAX now") into candidates the resolver can check.

export type SolanaPayRequest = {
  recipient: string;
  splToken: string | null;
  amount: string | null;
  label: string | null;
  message: string | null;
};

export type Parsed = {
  /** Solana addresses found anywhere. Could be a token mint or a pool. */
  addresses: string[];
  /** Cashtags and ticker-like slugs, upper-cased, without "$". */
  tickers: string[];
  /** A tweet to fetch, normalised to https://x.com/{user}/status/{id}. */
  tweetUrl: string | null;
  /** Parsed Solana Pay URI when a payment QR/link was shared or pasted. */
  solanaPay: SolanaPayRequest | null;
  /** The text with URLs removed, for name matching ("tesla"). */
  text: string;
};

const BASE58 = /[1-9A-HJ-NP-Za-km-z]{32,44}/g;
const IS_BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const URL_RE = /https?:\/\/[^\s<>"')\]]+/gi;
const SOLANA_PAY_RE = /solana:[^\s<>"')\]]+/gi;
const CASHTAG = /(?:^|[^\w$])\$([A-Za-z][A-Za-z0-9]{0,9}(?:\.[A-Za-z])?)(?!\w)/g;
const TWEET = /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/(\w{1,15})\/status\/(\d{1,25})/i;
const TICKER_SLUG = /^[a-z]{1,6}(?:x|on|b)?$/i;

function uniq<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}

/** Parse a Solana Pay transfer request URI: solana:<recipient>?spl-token=<mint>&amount=... */
function fromSolanaPay(raw: string): SolanaPayRequest | null {
  const withoutScheme = raw.replace(/^solana:(?:\/\/)?/i, "");
  const [pathPart, queryPart = ""] = withoutScheme.split("?", 2);
  const recipient = decodeURIComponent(pathPart ?? "").trim();
  if (!IS_BASE58.test(recipient)) return null;
  const params = new URLSearchParams(queryPart);
  const tokenParam = params.get("spl-token")?.trim() ?? null;
  const splToken = tokenParam && IS_BASE58.test(tokenParam) ? tokenParam : null;
  const amount = params.get("amount")?.trim() || null;
  const label = params.get("label")?.trim() || null;
  const message = params.get("message")?.trim() || null;
  return { recipient, splToken, amount, label, message };
}

/** Addresses and ticker slugs from a shared link (jup.ag, solscan, birdeye, dexscreener, pump.fun, xstocks.fi...). */
function fromUrl(raw: string): { addresses: string[]; tickers: string[] } {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { addresses: [], tickers: [] };
  }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const parts = [
    ...url.pathname.split(/[\/\-_]/),
    ...[...url.searchParams.values()].flatMap((v) => v.split(/[\/\-_,]/)),
  ].filter(Boolean);
  const addresses = parts.filter((p) => IS_BASE58.test(p));
  const tickers: string[] = [];
  // xstocks.fi/us/products/tslax, and similar product slugs.
  if (host.endsWith("xstocks.fi") || host.endsWith("xstocks.com")) {
    const slug = url.pathname.split("/").filter(Boolean).pop() ?? "";
    if (TICKER_SLUG.test(slug)) tickers.push(slug.toUpperCase());
  }
  return { addresses, tickers };
}

export function parseInput(input: string): Parsed {
  const text = input.slice(0, 2000);
  const urls = text.match(URL_RE) ?? [];
  const payUris = text.match(SOLANA_PAY_RE) ?? [];
  const tweet = urls.map((u) => u.match(TWEET)).find(Boolean);
  const tweetUrl = tweet ? `https://x.com/${tweet[1]}/status/${tweet[2]}` : null;

  const addresses: string[] = [];
  const tickers: string[] = [];
  let solanaPay: SolanaPayRequest | null = null;

  for (const rawPay of payUris) {
    const parsedPay = fromSolanaPay(rawPay);
    if (!parsedPay) continue;
    if (!solanaPay) solanaPay = parsedPay;
    if (parsedPay.splToken) addresses.push(parsedPay.splToken);
  }

  for (const u of urls) {
    if (TWEET.test(u)) continue;
    const r = fromUrl(u);
    addresses.push(...r.addresses);
    tickers.push(...r.tickers);
  }

  const rest = text.replace(URL_RE, " ").replace(SOLANA_PAY_RE, " ");
  addresses.push(...(rest.match(BASE58) ?? []).filter((a) => /\d/.test(a) || a.length >= 40));
  for (const m of rest.matchAll(CASHTAG)) tickers.push(m[1].toUpperCase());

  return {
    addresses: uniq(addresses),
    tickers: uniq(tickers),
    tweetUrl,
    solanaPay,
    text: rest.replace(/\s+/g, " ").trim(),
  };
}

/** Plain text of a tweet's oEmbed HTML. */
export function tweetHtmlToText(html: string): string {
  return html
    .replace(/<a [^>]*>(.*?)<\/a>/gi, " $1 ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&mdash;.*$/s, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Lower-case name with issuer branding stripped: "Tesla xStock" -> "tesla". */
export function normaliseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(
      /\b(x ?stocks?|tokeni[sz]ed( stock)?|ondo|backpack securities|backpack|securitize|b ?stocks?|dinari|d ?shares?|robinhood)\b/g,
      " ",
    )
    .replace(/\b(inc|corp|corporation|co|ltd|plc|class [a-c]|holdings|the)\b\.?/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
