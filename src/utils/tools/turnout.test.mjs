import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EVENT_TYPES,
  BUCKETS,
  eventType,
  toCount,
  forecastFromInvites,
  invitesForCapacity,
  shiftRange,
  defaultShowRates,
  setShowRate,
  deadlinePassed,
  bandPosition,
  forecastFromReplies,
  pct,
  oneDecimal,
} from "./turnout.mjs";

test("every type has ordered ranges inside 0..1", () => {
  for (const t of EVENT_TYPES) {
    const ranges = [t.invite, ...BUCKETS.map((b) => t.show[b])];
    for (const r of ranges) {
      assert.ok(r.low >= 0 && r.high <= 1, t.id);
      assert.ok(r.low <= r.likely && r.likely <= r.high, t.id);
    }
    assert.equal(t.show.no.likely, 0, `${t.id}: a no stays a no by default`);
  }
});

test("unknown type falls back to the default", () => {
  assert.equal(eventType("nope").id, "wedding-local");
});

test("toCount cleans input", () => {
  assert.equal(toCount(""), 0);
  assert.equal(toCount("12"), 12);
  assert.equal(toCount(-3), 0);
  assert.equal(toCount(4.9), 4);
  assert.equal(toCount(NaN), 0);
});

test("local wedding: 150 invited → 120 / 128 / 135", () => {
  const f = forecastFromInvites("wedding-local", 150);
  assert.deepEqual([f.low, f.likely, f.high], [120, 128, 135]);
});

test("forecast from invites is ordered and never exceeds the invite count", () => {
  for (const t of EVENT_TYPES) {
    for (const n of [0, 1, 7, 33, 150, 1000]) {
      const f = forecastFromInvites(t.id, n);
      assert.ok(f.low <= f.likely && f.likely <= f.high && f.high <= n, `${t.id} ${n}`);
    }
  }
});

test("capacity: safe invites fit even at the high rate", () => {
  for (const t of EVENT_TYPES) {
    for (const c of [1, 10, 25, 80, 120, 300]) {
      const r = invitesForCapacity(t.id, c);
      assert.ok(r.safe * t.invite.high <= c + 1e-9, `${t.id} ${c}`);
      assert.ok((r.safe + 1) * t.invite.high > c, `${t.id} ${c} safe is the max`);
      assert.ok(r.safe <= r.typical);
    }
  }
});

test("capacity: local wedding venue of 120", () => {
  const r = invitesForCapacity("wedding-local", 120);
  assert.equal(r.safe, 133); // 133 × 90% = 119.7
  assert.equal(r.typical, 141); // 141 × 85% = 119.85
});

test("shiftRange keeps the spread and clamps", () => {
  const r = shiftRange({ low: 0.3, likely: 0.5, high: 0.6 }, 0.4);
  assert.ok(Math.abs(r.low - 0.2) < 1e-9 && Math.abs(r.high - 0.5) < 1e-9);
  const top = shiftRange({ low: 0.9, likely: 0.95, high: 0.98 }, 1);
  assert.equal(top.high, 1);
  assert.equal(top.likely, 1);
  const zero = shiftRange({ low: 0.1, likely: 0.25, high: 0.4 }, 0);
  assert.deepEqual([zero.low, zero.likely], [0, 0]);
  assert.ok(zero.high >= 0 && zero.high < 0.2);
  const over = shiftRange({ low: 0.1, likely: 0.2, high: 0.3 }, 7);
  assert.equal(over.likely, 1);
});

test("defaultShowRates returns a copy", () => {
  const a = defaultShowRates("party");
  a.yes.likely = 0.1;
  assert.equal(defaultShowRates("party").yes.likely, 0.8);
});

test("worked example on the page: local wedding 150 invited, replies so far", () => {
  const f = forecastFromReplies(
    { yes: 112, maybe: 4, noReply: 12, no: 22 },
    defaultShowRates("wedding-local"),
  );
  // 112×.95 = 106.4, 4×.5 = 2, 12×.25 = 3 → 111.4
  assert.equal(f.likely, 111);
  // 112×.9 = 100.8, 4×.3 = 1.2, 12×.1 = 1.2 → 103.2
  assert.equal(f.low, 103);
  // 112×.98 = 109.76, 4×.6 = 2.4, 12×.4 = 4.8 → 116.96
  assert.equal(f.high, 117);
  assert.equal(f.invited, 150);
  assert.equal(f.replied, 138);
  assert.equal(oneDecimal(f.lines[0].likely), "106.4");
});

test("deadline passed: no reply at 0% leaves only yes and maybe", () => {
  const rates = defaultShowRates("wedding-local");
  rates.noReply = shiftRange(rates.noReply, 0);
  const f = forecastFromReplies({ yes: 10, maybe: 0, noReply: 50, no: 0 }, rates);
  assert.equal(f.lines[2].likely, 0);
  assert.equal(f.likely, 10); // 9.5 rounds to 10
});

test("empty and junk input gives zeros", () => {
  const f = forecastFromReplies({}, defaultShowRates("party"));
  assert.deepEqual([f.low, f.likely, f.high, f.invited], [0, 0, 0, 0]);
  const g = forecastFromReplies({ yes: "x", maybe: -2 }, undefined);
  assert.equal(g.likely, 0);
});

test("pct and oneDecimal", () => {
  assert.equal(pct(0.85), "85%");
  assert.equal(pct(0.33), "33%");
  assert.equal(pct(2), "100%");
  assert.equal(oneDecimal(3), "3");
  assert.equal(oneDecimal(7.45), "7.5");
});

const round = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 100)]));

test("typing '4' then '40' gives the range of '40' (issue #97)", () => {
  // Each keystroke fires an input event: first the field holds "4", then "40".
  let rates = defaultShowRates("wedding-local"); // maybe: 30 / 50 / 60
  rates = setShowRate(rates, "wedding-local", "maybe", "4");
  rates = setShowRate(rates, "wedding-local", "maybe", "40");
  assert.deepEqual(round(rates.maybe), { low: 20, likely: 40, high: 50 });
  // Same as typing "40" straight away.
  assert.deepEqual(rates.maybe, setShowRate(defaultShowRates("wedding-local"), "wedding-local", "maybe", "40").maybe);
  // The old code shifted the already-shifted range: 36-50 %.
  const old = shiftRange(shiftRange(defaultShowRates("wedding-local").maybe, 0.04), 0.4);
  assert.equal(Math.round(old.low * 100), 36);
});

test("a rate typed after 'Deadline passed' gets its default spread back", () => {
  let rates = deadlinePassed(defaultShowRates("wedding-local"));
  assert.deepEqual(rates.noReply, { low: 0, likely: 0, high: 0 });
  rates = setShowRate(rates, "wedding-local", "noReply", "25"); // default 10 / 25 / 40
  assert.deepEqual(round(rates.noReply), { low: 10, likely: 25, high: 40 });
});

test("setShowRate: empty field keeps the rates, input is not mutated", () => {
  const rates = defaultShowRates("party");
  assert.equal(setShowRate(rates, "party", "yes", ""), rates);
  const next = setShowRate(rates, "party", "yes", "50");
  assert.equal(rates.yes.likely, 0.8);
  assert.equal(next.yes.likely, 0.5);
  assert.equal(next.maybe, rates.maybe);
});

test("bandPosition places the band on the track", () => {
  assert.deepEqual(bandPosition(25, 50, 75, 100), { left: "25.00%", width: "calc(75.00% - 25.00%)", mark: "50.00%" });
  assert.deepEqual(bandPosition(0, 0, 0, 0), { left: "0.00%", width: "calc(0.00% - 0.00%)", mark: "0.00%" });
  assert.equal(bandPosition(0, 5, 200, 100).width, "calc(100.00% - 0.00%)");
});
