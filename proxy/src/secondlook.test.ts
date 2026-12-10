import assert from "node:assert/strict";
import { test } from "node:test";

import { claimKind, impostorOrUnverified, issuerOf } from "./secondlook";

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

test("issuerOf reads the issuer from a token name", () => {
  assert.equal(issuerOf("Netflix - Backpack Securities"), "backpack");
  assert.equal(issuerOf("Tesla xStock"), "xstocks");
  assert.equal(issuerOf("NVIDIA (Ondo Tokenized)"), "ondo");
  assert.equal(issuerOf("Apple"), null);
});

test("naming an issuer the registry lists for this stock, with another mint, is an impostor", () => {
  assert.equal(impostorOrUnverified("xstocks", ["xStocks", "Ondo Finance"]), "IMPOSTOR");
});

test("naming an issuer the registry has no token from for this stock is unverified, not fake", () => {
  // e.g. Backpack's NFLX token, not yet in CoinGecko's registry (7,283 holders on 10 Dec)
  assert.equal(impostorOrUnverified("backpack", ["xStocks", "Ondo Finance", "Securitize"]), "UNVERIFIED");
});

test("using the stock's name with no issuer is an impostor", () => {
  assert.equal(impostorOrUnverified(null, ["xStocks"]), "IMPOSTOR");
});
