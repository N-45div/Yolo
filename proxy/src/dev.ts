// Local dev server: runs the same Hono app on Node (no workerd needed).
// Reads secrets from .dev.vars (gitignored). Production runs on Cloudflare Workers.
import { readFileSync, existsSync } from "node:fs";
import { serve } from "@hono/node-server";
import app from "./index";
import { listStocks } from "./registry";

function loadDevVars(): Record<string, string> {
  if (!existsSync(".dev.vars")) return {};
  const out: Record<string, string> = {};
  for (const line of readFileSync(".dev.vars", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

const env: Record<string, string> = { APP_ENV: "dev", ...loadDevVars() };
const port = Number(process.env.PORT ?? 8787);

serve({ fetch: (req) => app.fetch(req, env), port, hostname: "0.0.0.0" }, () => {
  console.log(`OpenStock proxy on http://localhost:${port}`);
  // Load the stock registry up front so the first Second Look isn't slow.
  if (env.COINGECKO_API_KEY)
    listStocks(env.COINGECKO_API_KEY).then(
      ({ stocks }) => console.log(`Registry warm: ${stocks.length} stocks`),
      (e) => console.warn(`Registry warm-up failed: ${(e as Error).message}`),
    );
});
