// The verdict may only use numbers that appear in this fact sheet.
// buildFacts turns Second Look + gap data into numbered, sourced facts;
// checkNumbers rejects any sentence quoting a number the facts don't contain.

import type { StockGap } from "./gap";
import type { Finding, Verdict } from "./secondlook";
import type { XMentions } from "./social";

export type Fact = { id: string; text: string; source: string };

const usd = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n < 1000 ? 2 : 0, maximumFractionDigits: n < 1000 ? 2 : 0 });
const short = (mint: string) => `${mint.slice(0, 4)}…${mint.slice(-4)}`;
const etDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
  });
const etTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }) + " ET";

export function buildFacts(finding: Finding, gap: StockGap | null, social: XMentions | null = null): Fact[] {
  const facts: Fact[] = [];
  const add = (text: string, source: string) => facts.push({ id: `F${facts.length + 1}`, text, source });
  const cg = "CoinGecko";

  add(`Second Look result: ${finding.verdict}. ${finding.headline}`, "Yolo registry check");
  const t = finding.token;
  if (t) {
    add(`Shared token: ${t.name} (${t.symbol}), mint ${short(t.mint)}.`, cg);
    add(`Shared token pool liquidity: ${usd(t.reserveUsd)}; 24h volume ${usd(t.volume24hUsd)}.`, cg);
    add(
      t.coingeckoCoinId
        ? `Shared token is listed on CoinGecko as "${t.coingeckoCoinId}".`
        : "Shared token is not listed on CoinGecko.",
      cg,
    );
  }
  const s = finding.stock;
  if (s) add(`Stock: ${s.name} (${s.ticker}).`, cg);
  const o = finding.officialToken;
  if (o) {
    add(
      `Official token: ${o.issuerName}'s ${o.symbol}, mint ${short(o.solanaMint)}` +
        (o.reserveUsd != null ? `, Solana liquidity ${usd(o.reserveUsd)}.` : "."),
      cg,
    );
  }
  if (finding.officialTokens.length > 1) {
    add(
      `${finding.officialTokens.length} issuers have an official ${s?.name ?? "stock"} token on Solana: ` +
        finding.officialTokens.map((x) => x.issuerName).join(", ") +
        ".",
      cg,
    );
  }
  for (const w of finding.safety?.warnings ?? []) {
    // Listing and liquidity are already stated by the token facts above.
    if (t && (w.startsWith("Not listed on CoinGecko") || w.startsWith("Pool liquidity"))) continue;
    add(`Safety: ${w}`, `${cg} onchain token info`);
  }
  if (finding.safety?.holders != null && !finding.safety.warnings.some((w) => w.includes("holders")))
    add(`Holders: ${finding.safety.holders.toLocaleString("en-US")}.`, `${cg} onchain token info`);
  if (finding.lookalikes.length)
    add(
      `${finding.lookalikes.length} other Solana token(s) use this name or ticker, e.g. ${finding.lookalikes[0].name} (${finding.lookalikes[0].symbol}).`,
      cg,
    );
  for (const r of finding.reasons) add(r, "Yolo registry check");
  if (social && social.count > 0) {
    const top = social.top[0];
    add(
      `${social.more ? `${social.count}+` : social.count} X post(s) in the last 24 hours mention this mint` +
        (top ? `; the most liked is by @${top.author}${top.followers != null ? ` (${top.followers.toLocaleString("en-US")} followers)` : ""}.` : "."),
      social.source,
    );
  }

  if (gap) {
    const m = gap.market;
    add(
      m.wallStreetOpen
        ? "Wall Street is open now."
        : `Wall Street is closed. Last close ${etDay(m.lastClose)}; next open ${etTime(m.nextOpen)}.`,
      "NYSE calendar",
    );
    if (gap.official)
      add(
        `${gap.ticker} official close on ${etDay(m.lastClose)}: ${usd(gap.official.close)}.`,
        gap.official.source.provider,
      );
    if (gap.token && gap.primary) {
      add(`${gap.primary.symbol} traded at ${usd(gap.token.atClose)} at that close and ${usd(gap.token.now)} now.`, cg);
    }
    if (gap.gapPct != null) {
      add(`Live gap: ${gap.gapPct > 0 ? "+" : ""}${gap.gapPct}% since the close.`, `${cg} (computed)`);
      if (gap.impliedStockPrice != null)
        add(`Onchain prices ${gap.ticker} at about ${usd(gap.impliedStockPrice)}.`, `${cg} (computed)`);
    }
    if (gap.livePremiumPct != null)
      add(`Token vs live share price: ${gap.livePremiumPct > 0 ? "+" : ""}${gap.livePremiumPct}%.`, `${cg} (computed)`);
    for (const r of gap.reasons) add(r, "Yolo gap engine");
  }
  return facts;
}

// ---------- number checking ----------

const NUM =
  /(\$)?(-|\+|−)?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?:\s?(%|thousand\b|million\b|billion\b|[kKmMbB](?![a-z])))?/gi;
// Time windows like "24 hours" or "24h" are units, not claims.
const TIME_UNIT = /^[\s-]?(h\b|hrs?\b|hours?\b)/i;
const MULT: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 };

type Num = { value: number; decimals: number; pct: boolean; raw: string };

export function numbersIn(text: string): Num[] {
  const out: Num[] = [];
  for (const m of text.matchAll(NUM)) {
    const [raw, , sign, int, frac = "", suffix = ""] = m;
    const before = text[m.index! - 1] ?? " ";
    const rest = text.slice(m.index! + raw.length);
    if (!suffix && TIME_UNIT.test(rest)) continue;
    // Skip digits glued to letters (mint fragments like "XsDo…zoB", "F3" fact ids).
    if (/[A-Za-z0-9_]/.test(before) || /^[A-Za-z_]/.test(rest)) continue;
    let value = Number(int.replace(/,/g, "") + frac);
    const mult = MULT[suffix.toLowerCase()];
    if (mult) value *= mult;
    if (sign === "-" || sign === "−") value = -value;
    out.push({ value, decimals: frac ? frac.length - 1 : 0, pct: suffix === "%", raw: raw.trim() });
  }
  return out;
}

/** True when a quoted number matches some fact number, allowing the rounding the writer used. */
function supported(n: Num, allowed: Num[]): boolean {
  return allowed.some((a) => {
    // A percentage must match a percentage: "5%" is not supported by "5 holders".
    if (a.pct !== n.pct) return false;
    for (const v of [a.value, Math.abs(a.value)]) {
      if (v === n.value || Math.abs(v) === Math.abs(n.value)) return true;
      // "$2.7M" for 2,677,584, "-0.3%" for -0.29%, "$410" for $410.65.
      const tol = Math.max(10 ** -n.decimals / 2, Math.abs(v) * 0.005);
      const mag = /([kmb]|thousand|million|billion)$/i.test(n.raw) ? Math.abs(n.value) * 0.05 : tol;
      if (Math.abs(Math.abs(v) - Math.abs(n.value)) <= mag) return true;
    }
    return false;
  });
}

/** Numbers in `text` that no fact supports. Small counts (0-10) written as digits are allowed only if a fact has them. */
export function unsupportedNumbers(text: string, facts: Fact[]): string[] {
  const allowed = facts.flatMap((f) => numbersIn(f.text));
  return numbersIn(text)
    .filter((n) => !supported(n, allowed))
    .map((n) => n.raw);
}

/** Drop sentences that quote unsupported numbers. Returns kept text and what was dropped. */
export function keepSupported(text: string, facts: Fact[]): { text: string; dropped: string[] } {
  // Split after . ! ? followed by a space, so decimals like $410.65 stay whole.
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const kept: string[] = [];
  const dropped: string[] = [];
  for (const s of sentences) (unsupportedNumbers(s, facts).length ? dropped : kept).push(s.trim());
  return { text: kept.join(" ").trim(), dropped };
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  REAL: "Real",
  IMPOSTOR: "Impostor",
  UNVERIFIED: "Unverified",
  NOT_A_STOCK: "Not a stock",
  NOT_FOUND: "Not found",
};
