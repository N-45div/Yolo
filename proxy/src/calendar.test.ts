import assert from "node:assert/strict";
import { test } from "node:test";
import { etWallToUtc, marketStatus } from "./calendar";

const iso = (d: Date) => d.toISOString();

test("weekend points back to Friday's close", () => {
  const s = marketStatus(new Date("2026-12-06T15:00:00Z")); // Sun
  assert.equal(s.wallStreetOpen, false);
  assert.equal(s.lastCloseDate, "2026-12-04");
  assert.equal(iso(s.lastClose), "2026-12-04T21:00:00.000Z"); // 16:00 EST
  assert.equal(iso(s.nextOpen), "2026-12-07T14:30:00.000Z");
});

test("open during regular hours", () => {
  const s = marketStatus(new Date("2026-12-07T15:00:00Z")); // Mon 10:00 ET
  assert.equal(s.wallStreetOpen, true);
  assert.equal(s.lastCloseDate, "2026-12-04");
});

test("after close uses today's close", () => {
  const s = marketStatus(new Date("2026-12-07T22:00:00Z")); // Mon 17:00 ET
  assert.equal(s.wallStreetOpen, false);
  assert.equal(s.lastCloseDate, "2026-12-07");
});

test("summer uses EDT", () => {
  assert.equal(iso(etWallToUtc("2026-07-01", 16 * 60)), "2026-07-01T20:00:00.000Z");
});

test("holidays and early closes", () => {
  // Fri 25 Dec 2026 is closed; Thu 24 Dec closes at 13:00.
  const s = marketStatus(new Date("2026-12-26T15:00:00Z"));
  assert.equal(s.lastCloseDate, "2026-12-24");
  assert.equal(iso(s.lastClose), "2026-12-24T18:00:00.000Z");
  assert.equal(iso(s.nextOpen), "2026-12-28T14:30:00.000Z");
  // Good Friday 2027 is closed.
  assert.equal(marketStatus(new Date("2027-03-26T16:00:00Z")).wallStreetOpen, false);
});
