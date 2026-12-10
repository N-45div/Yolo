// "Who's pushing this on X": recent X posts that mention a mint, via Monid
// (TikHub's X search). Used on IMPOSTOR verdicts to show the fake is being shilled.
// Pay-per-call ($0.02), so results are cached and the call is skipped without a key.

import { MINUTE, memo } from "./cache";

const MONID = "https://api.monid.ai/v1";
const ENDPOINT = { provider: "tikhub", endpoint: "/api/v1/twitter/web_v2/fetch_search_timeline" };
const DEADLINE_MS = 9_000;
const PAGE = 20; // X returns about 20 posts per page

export type XPost = { url: string; author: string; followers: number | null; likes: number; text: string; at: string };
export type XMentions = {
  query: string;
  window: "24h";
  count: number;
  /** true when the page was full, so there are probably more. */
  more: boolean;
  top: XPost[];
  source: "X search via Monid";
};

type Tweet = {
  type: string;
  tweet_id: string;
  screen_name: string;
  favorites?: number;
  created_at: string;
  text: string;
  user_info?: { followers_count?: number };
};
type Run = { runId?: string; status?: string; output?: { timeline?: Tweet[] } };

async function monid(key: string, path: string, body?: unknown): Promise<Run> {
  const res = await fetch(`${MONID}${path}`, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(DEADLINE_MS),
  });
  if (!res.ok && res.status !== 202) throw new Error(`Monid ${res.status}`);
  return (await res.json()) as Run;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Posts from the last 24h that mention `term` (a mint address works best). Null on any failure. */
export function xMentions(key: string | undefined, term: string): Promise<XMentions | null> {
  if (!key) return Promise.resolve(null);
  return memo(`x:${term}`, 10 * MINUTE, async () => {
    const started = Date.now();
    let run = await monid(key, "/run", {
      ...ENDPOINT,
      input: { queryParams: { keyword: `"${term}" within_time:1d`, search_type: "Latest", need_format: true } },
    });
    while ((run.status === "RUNNING" || run.status === "PENDING") && run.runId) {
      if (Date.now() - started > DEADLINE_MS) throw new Error("Monid timed out");
      await sleep(1_000);
      run = await monid(key, `/runs/${run.runId}`);
    }
    if (run.status !== "COMPLETED") throw new Error(`Monid run ${run.status}`);
    const posts = (run.output?.timeline ?? []).filter((t) => t.type === "tweet");
    return {
      query: term,
      window: "24h" as const,
      count: posts.length,
      more: posts.length >= PAGE,
      top: posts
        .sort((a, b) => (b.favorites ?? 0) - (a.favorites ?? 0))
        .slice(0, 3)
        .map((t) => ({
          url: `https://x.com/${t.screen_name}/status/${t.tweet_id}`,
          author: t.screen_name,
          followers: t.user_info?.followers_count ?? null,
          likes: t.favorites ?? 0,
          text: t.text.replace(/\s+/g, " ").slice(0, 200),
          at: new Date(t.created_at).toISOString(),
        })),
      source: "X search via Monid" as const,
    };
  }).catch(() => null);
}
