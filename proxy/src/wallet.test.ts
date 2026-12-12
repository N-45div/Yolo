import assert from "node:assert/strict";
import { test } from "node:test";

import { assetPart, tokenVerdict } from "./secondlook";
import { cleanMints, MAX_MINTS } from "./wallet";

const NVDAX = "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh";
const FAKE = "HCGovyz4mrn3RqP7X2qEVHPLfQMU9QmKo4WvgwYmL45Z";

test("an official issuer mint held in the wallet is real", () => {
  const v = tokenVerdict({
    mint: NVDAX,
    name: "NVIDIA xStock",
    officialMints: [NVDAX],
    officialIssuerNames: ["xStocks"],
    claim: "impostor",
    stockMatched: true,
  });
  assert.equal(v, "REAL");
});

test("a token using a stock's name with another mint is fake", () => {
  const v = tokenVerdict({
    mint: FAKE,
    name: "Tesla xStock",
    officialMints: [NVDAX],
    officialIssuerNames: ["xStocks"],
    claim: "impostor",
    stockMatched: true,
  });
  assert.equal(v, "IMPOSTOR");
});

test("a token naming an issuer with no listed token for that stock is unverified", () => {
  const v = tokenVerdict({
    mint: FAKE,
    name: "Netflix - Backpack Securities",
    officialMints: [NVDAX],
    officialIssuerNames: ["xStocks", "Ondo Finance"],
    claim: "impostor",
    stockMatched: true,
  });
  assert.equal(v, "UNVERIFIED");
});

test("a memecoin that only shares a ticker is left out of the wallet check", () => {
  const v = tokenVerdict({
    mint: FAKE,
    name: "Tesla Inu",
    officialMints: [NVDAX],
    officialIssuerNames: ["xStocks"],
    claim: "ticker",
    stockMatched: true,
  });
  assert.equal(v, "NOT_A_STOCK");
});

test("cleanMints keeps valid, unique mints and caps the list", () => {
  assert.deepEqual(cleanMints([NVDAX, NVDAX, "not a mint", 42]), [NVDAX]);
  assert.deepEqual(cleanMints("nope"), []);
  const many = Array.from(
    { length: MAX_MINTS + 20 },
    (_, i) =>
      NVDAX.slice(0, -2) +
      "ABCDEFGHJKLMNPQRSTUVWXYZ"[i % 24] +
      "abcdefghijkmnopqrstuvwxyz"[Math.floor(i / 24)],
  );
  assert.equal(cleanMints(many).length, MAX_MINTS);
});

test("a token that only borrows an issuer's brand, naming no stock, is fake", () => {
  const v = tokenVerdict({
    mint: FAKE,
    name: "xStocks",
    officialMints: [],
    officialIssuerNames: [],
    claim: "impostor",
    stockMatched: false,
  });
  assert.equal(v, "IMPOSTOR");
});

test("a token naming an asset and an issuer, but no listed stock, is unverified", () => {
  const v = tokenVerdict({
    mint: FAKE,
    name: "iShares MSCI Brazil ETF - Backpack Securities",
    officialMints: [],
    officialIssuerNames: [],
    claim: "impostor",
    stockMatched: false,
  });
  assert.equal(v, "UNVERIFIED");
  assert.equal(assetPart("xStocks"), "");
  assert.equal(assetPart("Tokenized Stock Token"), "");
});
