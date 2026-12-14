import assert from "node:assert/strict";
import { test } from "node:test";

import { BuyError, jupiterError, sellQuote } from "./buy";

test("no route is explained in plain words, with the raw answer kept aside", () => {
  const e = jupiterError(400, '{"error":"No routes found","errorCode":"NO_ROUTES_FOUND"}');
  assert.equal(e.status, 409);
  assert.match(e.message, /too little liquidity/);
  assert.doesNotMatch(e.message, /[{}]/);
});

test("any other Jupiter failure says nothing was sent", () => {
  const e = jupiterError(500, "<html>oops</html>");
  assert.equal(e.status, 502);
  assert.match(e.message, /Nothing was sent/);
  assert.doesNotMatch(e.message, /html/);
});

test("sellQuote rejects invalid stockId, addresses, and non-positive amounts", async () => {
  const validAddr = "KeGv7bsfR4MheC1CkmnAVceoApjrkvBhHYjWb67ondo";
  await assert.rejects(
    () => sellQuote("key", { stockId: "BAD ID!", mint: validAddr, user: validAddr, receive: "USDC", amount: 1 }),
    (e: unknown) => e instanceof BuyError && e.status === 400,
  );
  await assert.rejects(
    () => sellQuote("key", { stockId: "tesla", mint: "not-a-mint", user: validAddr, receive: "USDC", amount: 1 }),
    (e: unknown) => e instanceof BuyError && e.status === 400,
  );
  await assert.rejects(
    () => sellQuote("key", { stockId: "tesla", mint: validAddr, user: validAddr, receive: "USDC", amount: 0 }),
    (e: unknown) => e instanceof BuyError && e.status === 400,
  );
});
