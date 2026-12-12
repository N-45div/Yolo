// The app's address-comparison rules. They're plain TypeScript, so they run here with the proxy's tests.
import assert from "node:assert/strict";
import { test } from "node:test";

import type { Verdict } from "../../app/src/features/look/look-types";
import { mayHoldAddress, moreCautious, sharedEnds, sharedEndsText, verdictHeadline } from "../../app/src/features/look/compare";

const REAL = "KeGv7bsfR4MheC1CkmnAVceoApjrkvBhHYjWb67ondo";
const FAKE = "aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo";

test("the fake and the real Tesla share only their last four characters", () => {
  assert.deepEqual(sharedEnds(FAKE, REAL), { start: 0, end: 4 });
  assert.equal(sharedEndsText(sharedEnds(FAKE, REAL)), "Only the last 4 characters match.");
});

test("address case matters, and identical addresses don't overlap twice", () => {
  assert.deepEqual(sharedEnds("ABcd", "abcd"), { start: 0, end: 2 });
  assert.deepEqual(sharedEnds("abcd", "abcd"), { start: 4, end: 0 });
  assert.deepEqual(sharedEnds("aXa", "aa"), { start: 1, end: 1 });
});

test("when two checks disagree the safer answer is shown", () => {
  const real: { verdict: Verdict } = { verdict: "REAL" };
  const fake: { verdict: Verdict } = { verdict: "IMPOSTOR" };
  const none: { verdict: Verdict } = { verdict: "NOT_FOUND" };
  assert.equal(moreCautious(real, fake), fake);
  assert.equal(moreCautious(fake, real), fake);
  assert.equal(moreCautious(real, none), none);
});

test("only text that can hold an address gets the quick check", () => {
  assert.equal(mayHoldAddress("buy $TSLAX now"), false);
  assert.equal(mayHoldAddress(`buy ${REAL}`), true);
  assert.equal(mayHoldAddress("https://x.com/a/status/1"), true);
});

test("the headline names the issuer a fake pretends to be", () => {
  const f: any = {
    query: { kind: "address", value: FAKE },
    verdict: "IMPOSTOR",
    headline: "",
    stock: { name: "Tesla" },
    claimedIssuer: "ondo",
    officialToken: { issuerName: "Ondo Finance" },
    officialTokens: [],
  };
  assert.equal(verdictHeadline(f), "This isn’t Ondo Finance’s Tesla token");
  assert.equal(verdictHeadline({ ...f, claimedIssuer: null }), "This isn’t an official Tesla token");
});
