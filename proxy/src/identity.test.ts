// The quick check the app shows first, run end to end against a stubbed CoinGecko.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import app from "./index";

const XSTOCK = "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB";
const ONDO = "KeGv7bsfR4MheC1CkmnAVceoApjrkvBhHYjWb67ondo";
const FAKE = "aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo";
const BONK = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
const GONE = "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin";
const FLAKY = "7dHbWXmci3dT8UFYWYZweBLXgycu7Y3iL6trKn1Y7ARj";

const TOKENS: Record<string, [string, string, string | null]> = {
  [XSTOCK]: ["Tesla xStock", "TSLAx", "tesla-xstock"],
  [ONDO]: ["Tesla (Ondo Tokenized)", "TSLAon", "tesla-ondo"],
  [FAKE]: ["Tesla (Ondo Tokenized)", "TSLAon", null],
  [BONK]: ["Bonk", "Bonk", "bonk"],
};
let calls: string[] = [];

globalThis.fetch = (async (input: string) => {
  const path = new URL(input).pathname.replace("/api/v3", "");
  calls.push(path);
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  if (path === "/rwas/markets") return json([{ id: "tesla", symbol: "tsla", name: "Tesla", asset_type: "stock" }]);
  if (path === "/rwas/tesla")
    return json({
      id: "tesla",
      symbol: "tsla",
      name: "Tesla",
      tokens: [
        { id: "tesla-xstock", symbol: "tslax", name: "Tesla xStock", platforms: { solana: XSTOCK }, issuer_details: { id: "xstocks", name: "xStocks" } },
        { id: "tesla-ondo", symbol: "tslaon", name: "Tesla (Ondo Tokenized)", platforms: { solana: ONDO }, issuer_details: { id: "ondo", name: "Ondo Finance" } },
      ],
    });
  if (path.endsWith(FLAKY)) return json({}, 503);
  const mint = path.match(/\/tokens\/(\w+)$/)?.[1];
  if (mint && TOKENS[mint]) {
    const [name, symbol, id] = TOKENS[mint];
    return json({ data: { attributes: { address: mint, name, symbol, coingecko_coin_id: id, price_usd: "1", total_reserve_in_usd: "1" } } });
  }
  return json({}, 404);
}) as typeof fetch;

const look = async (text: string) => {
  const res = await app.request(
    "/second-look",
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, view: "identity" }) },
    { COINGECKO_API_KEY: "test" },
  );
  return { status: res.status, body: (await res.json()) as any };
};

beforeEach(() => {
  calls = [];
});

test("the quick check skips liquidity, search and safety calls", async () => {
  const { body } = await look(FAKE);
  assert.equal(body.verdict, "IMPOSTOR");
  assert.deepEqual(calls.filter((p) => /\/pools|\/info|\/search/.test(p)), []);
  assert.ok(Date.parse(body.findings[0].registryFetchedAt));
});

test("a fake is compared with the issuer it names, not the first one listed", async () => {
  const { body } = await look(FAKE);
  assert.equal(body.findings[0].claimedIssuer, "ondo");
  assert.equal(body.findings[0].officialToken.solanaMint, ONDO);
});

test("both genuine Teslas are real, each under its own issuer", async () => {
  for (const [mint, issuer] of [[XSTOCK, "xStocks"], [ONDO, "Ondo Finance"]]) {
    const { body } = await look(mint);
    assert.equal(body.verdict, "REAL");
    assert.equal(body.findings[0].officialToken.issuerName, issuer);
  }
});

test("$TSLA beside another token's address never reads as real", async () => {
  const bonk = await look(`$TSLA is live, buy ${BONK}`);
  assert.equal(bonk.body.verdict, "NOT_A_STOCK");
  assert.match(bonk.body.findings[0].headline, /Bonk.*not Tesla stock/);
  assert.equal((await look(`$TSLA is live, buy ${GONE}`)).body.verdict, "NOT_FOUND");
});

test("a CoinGecko failure is an error, not a verdict", async () => {
  const { status, body } = await look(FLAKY);
  assert.equal(status, 502);
  assert.equal(body.verdict, undefined);
});
