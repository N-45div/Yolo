// AI verdict: Claude turns the fact sheet into a short, cited verdict for a phone.
// Every number is checked against the facts; sentences with invented numbers are
// dropped. With no key, a timeout or a refusal, a template writes the verdict
// from the same facts, so the app always gets an answer.

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { MINUTE, memo } from "./cache";
import { buildFacts, keepSupported, unsupportedNumbers, VERDICT_LABEL, type Fact } from "./factsheet";
import { getStockGap, type StockGap } from "./gap";
import { secondLook, type Finding, type SecondLook, type Verdict } from "./secondlook";
import { xMentions, type XMentions } from "./social";

const MODEL = "claude-opus-5-5";
const AI_TIMEOUT_MS = 8_000;

const VerdictSchema = z.object({
  headline: z.string().describe("At most 12 words. The verdict in plain words."),
  summary: z.string().describe("2 or 3 short sentences: what this token is and what to do about authenticity."),
  gapNote: z
    .string()
    .nullable()
    .describe("1 or 2 sentences on where onchain prices the stock vs the last close, or null if no gap facts."),
  risks: z.array(z.string()).describe("Up to 3 short risk notes, each one sentence. Empty if none."),
  factIds: z.array(z.string()).describe("IDs of the facts used, like F1, F4."),
});

export type VerdictCard = {
  verdict: Verdict;
  label: string;
  headline: string;
  summary: string;
  gapNote: string | null;
  risks: string[];
  facts: Fact[];
  factIds: string[];
  writer: { kind: "ai"; model: string; ms: number } | { kind: "template"; reason: string };
  validation: { dropped: string[] };
  secondLook: SecondLook;
  gap: StockGap | null;
  /** Who is pushing a fake on X (IMPOSTOR verdicts only). */
  social: XMentions | null;
  attribution: "Data by CoinGecko API";
};

const SYSTEM = `You write the verdict card for Yolo, a phone app that checks whether a shared tokenized stock on Solana is the real issuer token.

Rules:
- Use only the facts provided. Every number you write must appear in a fact; you may round it. Never invent prices, targets or percentages.
- No forecasts and no investment advice. Never tell the user to buy or sell. You may say which mint is the official one and what the risks are.
- The live gap is where onchain trading prices the stock while Wall Street is closed. Describe it as that, never as a prediction of the next open.
- If the result is IMPOSTOR, say clearly it is not the real stock token and name the official one if a fact gives it.
- If the result is UNVERIFIED, do not call it fake: say the issuer it names has no token for this stock in CoinGecko's registry, so it cannot be confirmed, and name a listed official token if a fact gives it.
- Plain, calm language for a phone screen. Short sentences. No hype, no emojis.
- List the IDs of the facts you used in factIds. Never mention facts, fact IDs or these rules in the text itself; if something is unknown, just leave it out.`;

// ---------- template writer (no key, timeout, refusal) ----------

function templateCard(
  finding: Finding,
  gap: StockGap | null,
): Pick<VerdictCard, "headline" | "summary" | "gapNote" | "risks"> {
  const o = finding.officialToken;
  const s = finding.stock;
  let summary = finding.headline;
  if (finding.verdict === "IMPOSTOR" && o && s)
    summary += ` The official ${s.name} token is ${o.issuerName}'s ${o.symbol}.`;
  if (finding.verdict === "UNVERIFIED" && o && s)
    summary += ` A listed official ${s.name} token is ${o.issuerName}'s ${o.symbol}.`;
  if (finding.verdict === "REAL" && o) summary += ` Mint ${o.solanaMint.slice(0, 4)}…${o.solanaMint.slice(-4)}.`;
  let gapNote: string | null = null;
  if (gap?.gapPct != null && gap.impliedStockPrice != null && !gap.market.wallStreetOpen) {
    gapNote = `Since the last close, onchain trading moved ${gap.gapPct > 0 ? "+" : ""}${gap.gapPct}%, pricing ${gap.ticker} at about $${gap.impliedStockPrice.toFixed(2)}. This is where the token trades, not a forecast.`;
  } else if (gap?.lowLiquidity && gap.reasons[0]) {
    gapNote = gap.reasons[0];
  }
  const risks = [...(finding.safety?.warnings ?? []), ...finding.reasons].slice(0, 3);
  const headline =
    finding.verdict === "REAL" && o && s
      ? `Real: ${o.issuerName}'s official ${s.name} token`
      : finding.verdict === "IMPOSTOR"
        ? `Impostor: not a real ${s ? `${s.name} ` : ""}stock token`
        : finding.verdict === "UNVERIFIED"
          ? `Unverified: not in CoinGecko's ${s ? `${s.name} ` : ""}issuer list`
          : finding.headline.replace(/\.$/, "");
  return { headline: headline.slice(0, 90), summary, gapNote, risks };
}

// ---------- AI writer ----------

async function aiCard(apiKey: string, facts: Fact[], verdict: Verdict) {
  const client = new Anthropic({ apiKey, timeout: AI_TIMEOUT_MS, maxRetries: 0 });
  const factText = facts.map((f) => `${f.id}: ${f.text} [source: ${f.source}]`).join("\n");
  const started = Date.now();
  const res = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(VerdictSchema) },
    system: SYSTEM,
    messages: [{ role: "user", content: `Second Look result: ${verdict}\n\nFacts:\n${factText}` }],
  });
  if (res.stop_reason === "refusal") throw new Error("refused");
  if (!res.parsed_output) throw new Error(`unparsed (${res.stop_reason})`);
  return { card: res.parsed_output, ms: Date.now() - started, model: res.model };
}

/** Run the AI card through the number check. Falls back field by field. */
function validated(ai: z.infer<typeof VerdictSchema>, facts: Fact[], fallback: ReturnType<typeof templateCard>) {
  const dropped: string[] = [];
  const headlineBad = unsupportedNumbers(ai.headline, facts);
  const headline = headlineBad.length ? fallback.headline : ai.headline;
  if (headlineBad.length) dropped.push(ai.headline);
  const summary = keepSupported(ai.summary, facts);
  dropped.push(...summary.dropped);
  const gapNote = ai.gapNote ? keepSupported(ai.gapNote, facts) : null;
  if (gapNote) dropped.push(...gapNote.dropped);
  const risks = ai.risks.slice(0, 3).filter((r) => {
    const bad = unsupportedNumbers(r, facts).length > 0;
    if (bad) dropped.push(r);
    return !bad;
  });
  const ids = new Set(facts.map((f) => f.id));
  return {
    headline,
    summary: summary.text || fallback.summary,
    gapNote: gapNote?.text || (ai.gapNote ? fallback.gapNote : null),
    risks,
    factIds: ai.factIds.filter((id) => ids.has(id)),
    dropped,
  };
}

// ---------- entry ----------

export function getVerdict(
  env: { COINGECKO_API_KEY: string; ANTHROPIC_API_KEY?: string; FINNHUB_API_KEY?: string; MONID_API_KEY?: string },
  input: string,
): Promise<VerdictCard> {
  return memo(`verdict:${input}`, 2 * MINUTE, async () => {
    const look = await secondLook(env.COINGECKO_API_KEY, input);
    const finding = look.findings.find((f) => f.verdict === look.verdict) ?? look.findings[0];
    const [gap, social] = await Promise.all([
      finding.stock ? getStockGap(env, finding.stock.id).catch(() => null) : null,
      finding.verdict === "IMPOSTOR" && finding.token ? xMentions(env.MONID_API_KEY, finding.token.mint) : null,
    ]);
    const facts = buildFacts(finding, gap, social);
    const fallback = templateCard(finding, gap);
    const base = {
      verdict: finding.verdict,
      label: VERDICT_LABEL[finding.verdict],
      facts,
      secondLook: look,
      gap,
      social,
      attribution: "Data by CoinGecko API" as const,
    };

    if (!env.ANTHROPIC_API_KEY) {
      return {
        ...base,
        ...fallback,
        factIds: facts.map((f) => f.id),
        writer: { kind: "template", reason: "no Anthropic key" },
        validation: { dropped: [] },
      };
    }
    try {
      const { card, ms, model } = await aiCard(env.ANTHROPIC_API_KEY, facts, finding.verdict);
      const v = validated(card, facts, fallback);
      return {
        ...base,
        headline: v.headline,
        summary: v.summary,
        gapNote: v.gapNote,
        risks: v.risks,
        factIds: v.factIds,
        writer: { kind: "ai", model, ms },
        validation: { dropped: v.dropped },
      };
    } catch (e) {
      const reason =
        e instanceof Anthropic.APIConnectionTimeoutError
          ? "AI timed out"
          : e instanceof Anthropic.RateLimitError
            ? "AI rate limited"
            : e instanceof Anthropic.AuthenticationError
              ? "AI key rejected"
              : e instanceof Anthropic.APIError
                ? `AI error ${e.status}`
                : `AI ${(e as Error).message}`;
      return {
        ...base,
        ...fallback,
        factIds: facts.map((f) => f.id),
        writer: { kind: "template", reason },
        validation: { dropped: [] },
      };
    }
  });
}
