import assert from "node:assert/strict";
import { test } from "node:test";

import { claimKind } from "./secondlook";

const base = { stockMatched: true, nameMatch: false, issuerSymbol: false, issuerBrand: false, listedCoin: false };

test("copycat using an issuer symbol (TSLAx) is an impostor", () => {
  assert.equal(claimKind({ ...base, issuerSymbol: true }), "impostor");
  // even when its name is something else entirely
  assert.equal(claimKind({ ...base, issuerSymbol: true, listedCoin: true }), "impostor");
});

test("copycat using the stock's name is an impostor", () => {
  assert.equal(claimKind({ ...base, nameMatch: true }), "impostor");
});

test("memecoin that only shares the plain ticker is not called an impostor", () => {
  assert.equal(claimKind(base), "ticker");
});

test("unlisted token wearing an issuer brand is an impostor", () => {
  assert.equal(claimKind({ ...base, stockMatched: false, issuerBrand: true }), "impostor");
});

test("listed projects with issuer words in their name (ONDO, USDY) are not flagged", () => {
  assert.equal(claimKind({ ...base, stockMatched: false, issuerBrand: true, listedCoin: true }), "none");
  assert.equal(claimKind({ ...base, issuerBrand: true, listedCoin: true }), "ticker");
});
