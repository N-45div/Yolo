import assert from "node:assert/strict";
import { test } from "node:test";

import { claimKind, impostorOrUnverified, issuerOf, mentionedStocks, overallVerdict, stockSignals } from "./secondlook";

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

test("a ticker never makes another address look real", () => {
  // "$TSLA is live, buy <Bonk's mint>" used to come back REAL.
  assert.equal(
    overallVerdict([
      { kind: "address", verdict: "NOT_A_STOCK" },
      { kind: "ticker", verdict: "REAL" },
    ]),
    "NOT_A_STOCK",
  );
  assert.equal(
    overallVerdict([
      { kind: "address", verdict: "NOT_FOUND" },
      { kind: "ticker", verdict: "REAL" },
    ]),
    "NOT_FOUND",
  );
  assert.equal(overallVerdict([{ kind: "ticker", verdict: "REAL" }]), "REAL");
});

test("one fake address outranks a real one in the same post", () => {
  assert.equal(
    overallVerdict([
      { kind: "address", verdict: "REAL" },
      { kind: "address", verdict: "IMPOSTOR" },
    ]),
    "IMPOSTOR",
  );
});

const intel = { ticker: "INTC", stockName: "Intel", issuerSymbols: ["INTCX", "INTCON"], nameIsStock: false, listedCoin: false };
const pg = { ticker: "PG", stockName: "Procter & Gamble", issuerSymbols: ["PGX", "PGON"], nameIsStock: false, listedCoin: false };

test("a name written as the symbol (Apple / APPLE) still claims the stock", () => {
  const s = stockSignals({ name: "Apple", symbol: "APPLE", ticker: "AAPL", stockName: "Apple", issuerSymbols: ["AAPLX"], nameIsStock: true, listedCoin: false });
  assert.equal(s.nameMatch, true);
});

test("a listed coin that only shares a company's name (bridged TRX) makes no stock claim", () => {
  const s = stockSignals({ name: "TRON", symbol: "TRX", ticker: "TRON", stockName: "Tron", issuerSymbols: ["TRONX"], nameIsStock: true, listedCoin: true });
  assert.deepEqual(s, { nameMatch: false, issuerSymbol: false });
});

test("an issuer symbol spelled by accident is not a stock claim", () => {
  assert.equal(stockSignals({ ...pg, name: "Pepe Gallery Of Meme", symbol: "PGON" }).issuerSymbol, false);
  assert.equal(stockSignals({ ...pg, name: "Penguin Galaxy", symbol: "PGX" }).issuerSymbol, false);
});

test("copying an issuer's symbol style or naming the stock is a claim", () => {
  assert.equal(stockSignals({ ...intel, name: "Ethereum", symbol: "INTCon" }).issuerSymbol, true);
  assert.equal(stockSignals({ ...intel, name: "Intel Coin", symbol: "INTCX" }).issuerSymbol, true);
  assert.equal(stockSignals({ ...intel, name: "INTCX", symbol: "INTCX" }).issuerSymbol, true);
});

test("CoinGecko's coin id finds the company when the token name hides it", () => {
  const idx = { names: [["openai", "openai-pre-ipo"], ["apple", "apple"]] as [string, string][] };
  assert.deepEqual(mentionedStocks(idx, "preOPAI - Powered by Republic openai-republic-pre-ipo"), ["openai-pre-ipo"]);
  assert.deepEqual(mentionedStocks(idx, "Pineapple pineapple-coin"), []);
});
