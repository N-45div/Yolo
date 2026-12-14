import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import { BuyError, buyQuote, sellQuote } from "./buy";
import { marketStatus } from "./calendar";
import { getStockChart } from "./chart";
import { checkWallet, cleanMints } from "./wallet";
import { cg, isAllowed, UpstreamError } from "./coingecko";
import { getStockGap } from "./gap";
import { listStocks, STOCK_ID } from "./registry";
import { secondLook } from "./secondlook";
import { getVerdict } from "./verdict";

type Bindings = {
  COINGECKO_API_KEY: string;
  ANTHROPIC_API_KEY: string;
  FINNHUB_API_KEY?: string;
  MONID_API_KEY?: string;
  APP_ENV?: string;
  /** SHA-256 of the app's release certificate (public). */
  ANDROID_CERT_SHA256?: string;
  /** Cloudflare Workers rate limiter (wrangler.toml). Absent in local dev. */
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const ATTRIBUTION = "Data by CoinGecko API";

function upstreamStatus(e: unknown): 404 | 502 {
  return e instanceof UpstreamError && e.status === 404 ? 404 : 502;
}

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", cors());

// Routes that spend paid credit (CoinGecko, Anthropic, Monid, Jupiter) are rate limited per IP.
const LIMITED = /^\/(verdict|second-look|buy\/quote|sell\/quote|stock|wallet)(\/|$)/;
app.use("*", async (c, next) => {
  if (c.env.LIMITER && LIMITED.test(c.req.path)) {
    const ip = c.req.header("cf-connecting-ip") ?? "unknown";
    const { success } = await c.env.LIMITER.limit({ key: ip });
    if (!success) return c.json({ error: "Too many requests. Try again in a minute." }, 429);
  }
  await next();
});

// Lets wallets confirm that a connection request from "Yolo" comes from the app signed with our key.
app.get("/.well-known/assetlinks.json", (c) => {
  const cert = c.env.ANDROID_CERT_SHA256;
  if (!cert) return c.json([]);
  return c.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: "xyz.openstock.app", sha256_cert_fingerprints: [cert] },
    },
  ]);
});

app.get("/health", (c) =>
  c.json({
    ok: true,
    coingeckoKey: Boolean(c.env.COINGECKO_API_KEY),
    anthropicKey: Boolean(c.env.ANTHROPIC_API_KEY),
    finnhubKey: Boolean(c.env.FINNHUB_API_KEY),
    monidKey: Boolean(c.env.MONID_API_KEY),
    env: c.env.APP_ENV ?? "dev",
  }),
);

// Market status: NYSE regular hours with holidays and early closes.
app.get("/market-status", (c) => {
  const s = marketStatus();
  return c.json({
    wallStreetOpen: s.wallStreetOpen,
    solanaOpen: true,
    lastClose: s.lastClose.toISOString(),
    lastCloseDate: s.lastCloseDate,
    nextOpen: s.nextOpen.toISOString(),
  });
});

// Every tokenized stock Coingecko tracks.
app.get("/stocks", async (c) => {
  try {
    const { stocks, sources } = await listStocks(c.env.COINGECKO_API_KEY);
    return c.json({ stocks, count: stocks.length, sources: sources.map((s) => s.id), attribution: ATTRIBUTION });
  } catch (e) {
    return c.json({ error: (e as Error).message }, 502);
  }
});

// One stock: its real issuer tokens, Solana liquidity and the live gap.
app.get("/stock/:id", async (c) => {
  const id = c.req.param("id");
  if (!STOCK_ID.test(id)) return c.json({ error: "invalid id" }, 400);
  try {
    return c.json(await getStockGap(c.env, id));
  } catch (e) {
    return c.json({ error: (e as Error).message }, upstreamStatus(e));
  }
});

// Check my wallet: the app sends the mints it holds (not its address); we say which
// stock tokens among them are real, fake or unverified.
app.post("/wallet/check", async (c) => {
  const body = await c.req.json<{ mints?: unknown }>().catch(() => ({}) as { mints?: unknown });
  const mints = cleanMints(body.mints);
  if (!mints.length) return c.json({ items: [], checked: 0, unknown: 0, failed: 0, sources: [], attribution: "Data by CoinGecko API" });
  try {
    return c.json(await checkWallet(c.env, mints));
  } catch (e) {
    return c.json({ error: (e as Error).message }, upstreamStatus(e));
  }
});

// Chart: the official token's last 48 hours, in the stock's dollars, against the official close.
app.get("/stock/:id/chart", async (c) => {
  const id = c.req.param("id");
  if (!STOCK_ID.test(id)) return c.json({ error: "invalid id" }, 400);
  try {
    return c.json(await getStockChart(c.env, id));
  } catch (e) {
    return c.json({ error: (e as Error).message }, upstreamStatus(e));
  }
});

// Second Look: what was shared (tweet, link, mint, "$TSLAX") -> real token or impostor.
const MAX_INPUT = 2000;

type Ctx = Context<{ Bindings: Bindings }>;

/** POST { text } or GET ?q= for a handler that takes the shared text. */
function textRoute(path: string, run: (c: Ctx, text: string, view: unknown) => Promise<unknown>) {
  const handle = async (c: Ctx, input: unknown, view: unknown) => {
    if (typeof input !== "string" || !input.trim()) return c.json({ error: "send { text }" }, 400);
    if (input.length > MAX_INPUT) return c.json({ error: "text too long" }, 413);
    try {
      return c.json(await run(c, input, view));
    } catch (e) {
      return c.json({ error: (e as Error).message }, 502);
    }
  };
  app.post(path, async (c) => {
    const body = await c.req.json<{ text?: unknown; view?: unknown }>().catch(() => null);
    return handle(c, body?.text, body?.view);
  });
  app.get(path, (c) => handle(c, c.req.query("q"), c.req.query("view")));
}

// view "identity" answers only "which token is this address?", fast enough to show first.
textRoute("/second-look", (c, text, view) =>
  secondLook(c.env.COINGECKO_API_KEY, text, { quick: view === "identity" }),
);

// Verdict card: Second Look + live gap + a short cited write-up (AI, or template without a key).
textRoute("/verdict", (c, text) => getVerdict(c.env, text));

// Dev-only passthrough for allowlisted CoinGecko paths, handy while building.
// Only on when APP_ENV is explicitly "dev" (src/dev.ts sets it), never on the Worker.
app.get("/cg/*", async (c) => {
  if (c.env.APP_ENV !== "dev") return c.json({ error: "disabled" }, 404);
  const path = c.req.path.replace(/^\/cg/, "");
  if (!isAllowed(path)) return c.json({ error: "path not allowed" }, 403);
  try {
    const params = Object.fromEntries(new URL(c.req.url).searchParams);
    const { data, source } = await cg(c.env.COINGECKO_API_KEY, path, params);
    return c.json({ data, source, attribution: ATTRIBUTION });
  } catch (e) {
    return c.json({ error: (e as Error).message }, 502);
  }
});

// Buy the real token: guarded Jupiter quote + unsigned swap transaction for the wallet to sign.
app.post("/buy/quote", async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => ({}) as Record<string, unknown>);
  try {
    return c.json(
      await buyQuote(c.env.COINGECKO_API_KEY, {
        stockId: body.stockId,
        mint: body.mint,
        user: body.user,
        pay: body.pay,
        amount: body.amount,
        lamports: body.lamports,
      }),
    );
  } catch (e) {
    if (e instanceof BuyError) return c.json({ error: e.message, detail: e.detail }, e.status);
    return c.json({ error: (e as Error).message }, upstreamStatus(e));
  }
});

// Sell / True Cash-Out for the real token: official issuer mint -> USDC or SOL via Jupiter.
app.post("/sell/quote", async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => ({}) as Record<string, unknown>);
  try {
    return c.json(
      await sellQuote(c.env.COINGECKO_API_KEY, {
        stockId: body.stockId,
        mint: body.mint,
        user: body.user,
        receive: body.receive,
        amount: body.amount,
      }),
    );
  } catch (e) {
    if (e instanceof BuyError) return c.json({ error: e.message, detail: e.detail }, e.status);
    return c.json({ error: (e as Error).message }, upstreamStatus(e));
  }
});

// Day 7: /pack/today, /verify-genesis

export default app;
