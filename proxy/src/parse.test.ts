import assert from "node:assert/strict";
import { test } from "node:test";
import { normaliseName, parseInput, tweetHtmlToText } from "./parse";

const TSLAX = "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB";

test("cashtags", () => {
  const p = parseInput("buy $TSLAX now, also $nvda. $BRK.B too. Not $5 or US$100");
  assert.deepEqual(p.tickers, ["TSLAX", "NVDA", "BRK.B"]);
  assert.deepEqual(p.addresses, []);
});

test("bare mint and links", () => {
  assert.deepEqual(parseInput(`ape ${TSLAX}`).addresses, [TSLAX]);
  assert.deepEqual(parseInput(`https://jup.ag/swap/SOL-${TSLAX}`).addresses, [TSLAX]);
  assert.deepEqual(parseInput(`https://solscan.io/token/${TSLAX}?cluster=mainnet`).addresses, [TSLAX]);
  assert.deepEqual(parseInput(`https://jup.ag/swap?sell=SOL&buy=${TSLAX}`).addresses, [TSLAX]);
  assert.deepEqual(parseInput("https://xstocks.fi/us/products/tslax").tickers, ["TSLAX"]);
});

test("tweet links are normalised and not mined for addresses", () => {
  const p = parseInput("look https://twitter.com/someone/status/1234567890123?s=20");
  assert.equal(p.tweetUrl, "https://x.com/someone/status/1234567890123");
  assert.deepEqual(p.addresses, []);
});

test("ordinary long words are not addresses", () => {
  assert.deepEqual(parseInput("Supercalifragilisticexpialidocious is not a mint").addresses, []);
});

test("tweet html to text", () => {
  const html =
    '<blockquote><p lang="en">Loading up on <a href="https://x.com/search?q=%24TSLAx">$TSLAx</a> before Monday</p>&mdash; someone (@someone) <a href="#">Dec 6</a></blockquote>';
  assert.equal(tweetHtmlToText(html), "Loading up on $TSLAx before Monday");
});

test("issuer branding is stripped from names", () => {
  assert.equal(normaliseName("Tesla xStock"), "tesla");
  assert.equal(normaliseName("Tesla (Ondo Tokenized Stock)"), "tesla");
  assert.equal(normaliseName("Tesla - Backpack Securities"), "tesla");
  assert.equal(normaliseName("NVIDIA Corp."), "nvidia");
});

test("solana pay URIs extract spl-token without mistaking the recipient wallet for a mint", () => {
  const recipient = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
  const fakeOndo = "aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo";
  const p = parseInput(`solana:${recipient}?amount=2.5&spl-token=${fakeOndo}&label=OTC%20Desk&message=TSLAon`);
  assert.deepEqual(p.addresses, [fakeOndo]);
  assert.deepEqual(p.solanaPay, {
    recipient,
    splToken: fakeOndo,
    amount: "2.5",
    label: "OTC Desk",
    message: "TSLAon",
  });
});

test("solana pay URI without spl-token does not treat recipient wallet as a token mint", () => {
  const recipient = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
  const p = parseInput(`solana:${recipient}?amount=0.1&label=Coffee`);
  assert.deepEqual(p.addresses, []);
  assert.equal(p.solanaPay?.recipient, recipient);
  assert.equal(p.solanaPay?.splToken, null);
});
