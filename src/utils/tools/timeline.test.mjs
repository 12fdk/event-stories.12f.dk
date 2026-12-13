import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PARTY_TYPES,
  ITEMS,
  LENGTH_OPTIONS,
  partyType,
  defaultItems,
  parseTime,
  formatTime,
  formatDuration,
  normalizeLength,
  activeSegments,
  allocate,
  buildTimeline,
  timelineText,
} from "./timeline.mjs";

const allCombos = () => {
  const out = [];
  for (let mask = 0; mask < 1 << ITEMS.length; mask++) {
    out.push(Object.fromEntries(ITEMS.map((k, i) => [k, Boolean(mask & (1 << i))])));
  }
  return out;
};

test("every type is well formed", () => {
  const ids = new Set();
  for (const t of PARTY_TYPES) {
    assert.ok(!ids.has(t.id), t.id);
    ids.add(t.id);
    assert.ok(LENGTH_OPTIONS.includes(t.length), `${t.id} default length is a menu option`);
    assert.ok(t.setup >= 30 && t.cleanup >= 15, t.id);
    for (const s of t.segments) {
      assert.ok(s.min % 5 === 0 && s.min >= 0 && s.weight >= 0, `${t.id}/${s.key}`);
      if (s.item) assert.ok(ITEMS.includes(s.item), `${t.id}/${s.key}`);
    }
    for (const k of ITEMS) {
      assert.ok(t.segments.some((s) => s.item === k), `${t.id} has a segment for ${k}`);
    }
  }
});

test("unknown type falls back to the kids' party", () => {
  assert.equal(partyType("nope").id, "kids-birthday");
  assert.equal(buildTimeline({ type: "nope" }).type, "kids-birthday");
});

test("defaultItems returns a copy", () => {
  const a = defaultItems("baby-shower");
  a.cake = false;
  assert.equal(defaultItems("baby-shower").cake, true);
});

test("parseTime and formatTime", () => {
  assert.equal(parseTime("14:30"), 870);
  assert.equal(parseTime("9:05"), 545);
  assert.equal(parseTime("25:00", 1), 1);
  assert.equal(parseTime("", 7), 7);
  assert.equal(formatTime(870), "2:30 PM");
  assert.equal(formatTime(870, true), "14:30");
  assert.equal(formatTime(0), "12:00 AM");
  assert.equal(formatTime(720), "12:00 PM");
  assert.equal(formatTime(-30, true), "23:30");
  assert.equal(formatTime(1440 + 65, true), "01:05");
});

test("formatDuration", () => {
  assert.equal(formatDuration(45), "45 min");
  assert.equal(formatDuration(120), "2 h");
  assert.equal(formatDuration(150), "2 h 30 min");
});

test("normalizeLength clamps to 1–8 hours on a 5-minute grid", () => {
  assert.equal(normalizeLength("90"), 90);
  assert.equal(normalizeLength(12), 60);
  assert.equal(normalizeLength(9999), 480);
  assert.equal(normalizeLength(122), 120);
  assert.equal(normalizeLength("x", 180), 180);
});

test("items switch segments on and off; dessert replaces cake at a dinner", () => {
  const keys = (type, items) => activeSegments(type, items).map((s) => s.key);
  assert.ok(!keys("kids-birthday", {}).includes("cake"));
  assert.ok(keys("kids-birthday", { cake: true }).includes("cake"));
  assert.ok(keys("dinner-party", {}).includes("dessert"));
  assert.ok(!keys("dinner-party", { cake: true }).includes("dessert"));
});

test("every type, length and item combination fills the party exactly", () => {
  for (const t of PARTY_TYPES) {
    for (const length of LENGTH_OPTIONS) {
      for (const items of allCombos()) {
        const tl = buildTimeline({ type: t.id, start: "18:00", length, items });
        const party = tl.rows.filter((r) => r.phase === "party");
        assert.equal(party[0].start, tl.start, `${t.id} ${length}`);
        assert.equal(party.at(-1).end, tl.end, `${t.id} ${length}`);
        for (let i = 1; i < tl.rows.length; i++) {
          assert.equal(tl.rows[i].start, tl.rows[i - 1].end, `${t.id} ${length} contiguous`);
        }
        for (const r of tl.rows) {
          assert.ok(r.end > r.start, `${t.id} ${length} ${r.key} has a length`);
          assert.equal((r.end - r.start) % 5, 0, `${t.id} ${r.key} on the 5-minute grid`);
        }
        const fillers = new Set(t.segments.filter((s) => s.min === 0).map((s) => s.key));
        for (const r of party) {
          if (fillers.has(r.key)) assert.ok(r.end - r.start >= 10, `${t.id} ${length} ${r.key}: no 5-minute filler`);
        }
        assert.equal(tl.rows[0].key, "setup");
        assert.equal(tl.rows.at(-1).key, "cleanup");
        if (!tl.tooShort) {
          // Every segment gets at least its minimum.
          const segs = activeSegments(t.id, items);
          for (const s of segs) {
            const row = party.find((r) => r.key === s.key);
            if (s.min) assert.ok(row && row.end - row.start >= s.min, `${t.id} ${length} ${s.key}`);
          }
        }
      }
    }
  }
});

test("default kids' party at 2 PM: the worked example on the page", () => {
  const tl = buildTimeline({ type: "kids-birthday", start: "14:00", length: 120, items: defaultItems("kids-birthday") });
  const at = (key) => tl.rows.find((r) => r.key === key);
  assert.equal(formatTime(at("setup").start), "1:00 PM");
  assert.equal(formatTime(at("arrive").start), "2:00 PM");
  assert.equal(formatTime(at("cleanup").start), "4:00 PM");
  assert.equal(formatTime(at("cleanup").end), "4:45 PM");
  assert.ok(at("cake").start < at("gifts").start);
  assert.ok(!tl.tooShort);
});

test("surprise party: the guest of honor arrives 45 minutes after the guests", () => {
  const tl = buildTimeline({ type: "surprise", start: "19:00", length: 180, items: defaultItems("surprise") });
  const reveal = tl.rows.find((r) => r.key === "reveal");
  assert.equal(reveal.start - tl.start, 45);
});

test("baby shower keeps food before gifts before games", () => {
  const tl = buildTimeline({ type: "baby-shower", start: "13:00", length: 180, items: defaultItems("baby-shower") });
  const idx = (k) => tl.rows.findIndex((r) => r.key === k);
  assert.ok(idx("food") < idx("gifts") && idx("gifts") < idx("games"));
});

test("too short: flagged, still fits the length", () => {
  const items = { cake: true, speeches: true, games: true, gifts: true };
  const tl = buildTimeline({ type: "adult-party", start: "20:00", length: 60, items });
  assert.ok(tl.tooShort);
  assert.ok(tl.needed > 60);
  const party = tl.rows.filter((r) => r.phase === "party");
  assert.equal(party.reduce((s, r) => s + r.end - r.start, 0), 60);
});

test("allocate gives the leftover steps to the most flexible segment", () => {
  const segs = [
    { key: "a", min: 10, weight: 1 },
    { key: "b", min: 10, weight: 2 },
  ];
  const { durations } = allocate(segs, 30);
  // extra 10: a gets 0 (3.3 rounds down), b 5 (6.7), the last 5 go to b.
  assert.deepEqual(durations, [10, 20]);
});

test("a party past midnight wraps the clock", () => {
  const tl = buildTimeline({ type: "adult-party", start: "22:00", length: 240, items: {} });
  assert.equal(formatTime(tl.end, true), "02:00");
});

test("timelineText lists every row", () => {
  const tl = buildTimeline({ type: "dinner-party", start: "19:00", length: 210, items: defaultItems("dinner-party") });
  const text = timelineText(tl, true);
  assert.match(text, /^Dinner party, 19:00 to 22:30/);
  assert.equal(text.split("\n").length, tl.rows.length + 2);
});
