import { Hono } from "hono";
import { cors } from "hono/cors";
import { cg, isAllowed } from "./coingecko";

type Bindings = {
  COINGECKO_API_KEY: string;
  ANTHROPIC_API_KEY: string;
  APP_ENV?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", cors());

app.get("/health", (c) =>
  c.json({
    ok: true,
    coingeckoKey: Boolean(c.env.COINGECKO_API_KEY),
    anthropicKey: Boolean(c.env.ANTHROPIC_API_KEY),
    env: c.env.APP_ENV ?? "dev",
  }),
);

// Market status: Wall Street open/closed (NYSE regular hours, Mon–Fri 9:30–16:00 ET).
// Holidays are not handled yet (Day 2 TODO).
app.get("/market-status", (c) => {
  const now = new Date();
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const day = et.getDay();
  const mins = et.getHours() * 60 + et.getMinutes();
  const wallStreetOpen = day >= 1 && day <= 5 && mins >= 570 && mins < 960;
  return c.json({ wallStreetOpen, solanaOpen: true, etTime: et.toISOString() });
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
    return c.json({ data, source, attribution: "Data by CoinGecko API" });
  } catch (e) {
    return c.json({ error: (e as Error).message }, 502);
  }
});

// Day 2–3: /card/:id and /pack/today
// Day 5: /second-look
// Day 7: /verify-genesis

export default app;
