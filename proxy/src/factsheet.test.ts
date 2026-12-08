import assert from "node:assert/strict";
import { test } from "node:test";
import { keepSupported, numbersIn, unsupportedNumbers, type Fact } from "./factsheet";

const facts: Fact[] = [
  { id: "F1", text: "TSLA official close on Fri, Dec 4: $410.65.", source: "yahoo" },
  { id: "F2", text: "Live gap: -0.29% since the close.", source: "cg" },
  { id: "F3", text: "Official token: xStocks's TSLAX, mint XsDo…JzoB, Solana liquidity $2,677,584.", source: "cg" },
  { id: "F4", text: "Wall Street is closed. Next open Mon 9:30 AM ET.", source: "nyse" },
  { id: "F5", text: "Safety: Only 5 holders.", source: "cg" },
];

test("extracts money, percent and abbreviations, skips ids and units", () => {
  const ns = numbersIn("Gap -0.29%, $2.7M liquid, F3 says 24h volume, mint Xs9q");
  assert.deepEqual(
    ns.map((n) => n.value),
    [-0.29, 2_700_000],
  );
});

test("rounded restatements are supported", () => {
  assert.deepEqual(unsupportedNumbers("About $410, a -0.3% gap, $2.7M of liquidity, opens 9:30 on Dec 4.", facts), []);
  assert.deepEqual(unsupportedNumbers("Only 5 holders.", facts), []);
  assert.deepEqual(unsupportedNumbers("About $2.68 million of liquidity in the last 24 hours.", facts), []);
  assert.deepEqual(unsupportedNumbers("Liquidity is $9 million.", facts), ["$9 million"]);
});

test("invented numbers are caught", () => {
  assert.deepEqual(unsupportedNumbers("Tesla could hit $450 this week, up 5%.", facts), ["$450", "5%"]);
  assert.deepEqual(unsupportedNumbers("Liquidity is $9M.", facts), ["$9M"]);
});

test("only sentences with invented numbers are dropped", () => {
  const r = keepSupported("The real token is TSLAX. It may rally 12% by Monday. Close was $410.65.", facts);
  assert.equal(r.text, "The real token is TSLAX. Close was $410.65.");
  assert.deepEqual(r.dropped, ["It may rally 12% by Monday."]);
});
