import { Hono } from "hono";
import { cors } from "hono/cors";
import { marketStatus } from "./calendar";
import { cg, isAllowed, UpstreamError } from "./coingecko";
import { getStockGap } from "./gap";
import { listStocks, STOCK_ID } from "./registry";

type Bindings = {
  COINGECKO_API_KEY: string;
  ANTHROPIC_API_KEY: string;
  FINNHUB_API_KEY?: string;
  APP_ENV?: string;
};

const ATTRIBUTION = "Data by CoinGecko API";

function upstreamStatus(e: unknown): 404 | 502 {
  return e instanceof UpstreamError && e.status === 404 ? 404 : 502;
}

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", cors());

app.get("/health", (c) =>
  c.json({
    ok: true,
    coingeckoKey: Boolean(c.env.COINGECKO_API_KEY),
    anthropicKey: Boolean(c.env.ANTHROPIC_API_KEY),
    finnhubKey: Boolean(c.env.FINNHUB_API_KEY),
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

// Dev-only passthrough for allowlisted Coingecko paths, handy while building.
// Disabled in production.
app.get("/cg/*", async (c) => {
  if (c.env.APP_ENV === "production") return c.json({ error: "disabled" }, 404);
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

// Day 3: /resolve (Second Look)
// Day 5: /verdict
// Day 7: /pack/today, /verify-genesis

export default app;
