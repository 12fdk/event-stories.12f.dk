import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateFood,
  normalizeFoodInput,
  shoppingList,
  cakeFor,
  roundUp,
  fmt,
  calculateTrays,
  normalizeTrayInput,
  halfTrayServes,
  halfTrayRange,
  traysLabel,
  DISHES,
} from "./portions.mjs";

const get = (r, id) => r.groups.flatMap((g) => g.items).find((i) => i.id === id);

// The post /blog/how-much-food-per-person-for-a-party/ prints these cheat
// sheets. The calculator must give the same base numbers.
test("grazing cheat sheet matches the post (12/24/40)", () => {
  const expected = {
    12: { bites: 120, cheese: 1.5, bread: 2, veg: 2.5, dip: 3, hearty: 24 },
    24: { bites: 240, cheese: 3, bread: 4, veg: 4.5, dip: 6, hearty: 48 },
    40: { bites: 400, cheese: 5, bread: 6, veg: 7.5, dip: 10, hearty: 80 },
  };
  for (const [n, e] of Object.entries(expected)) {
    const r = calculateFood({ adults: Number(n), kids: 0, style: "heavy", hours: 2, alcohol: false });
    assert.equal(r.mode, "grazing");
    for (const [id, qty] of Object.entries(e)) assert.equal(get(r, id).qty, qty, `${n} ${id}`);
  }
});

test("seated dinner cheat sheet matches the post (12/24/40)", () => {
  const expected = {
    12: { protein: 6, starch: 6, veg: 9, salad: 12, rolls: 12 },
    24: { protein: 12, starch: 12, veg: 18, salad: 24, rolls: 24 },
    40: { protein: 20, starch: 20, veg: 30, salad: 40, rolls: 40 },
  };
  for (const [n, e] of Object.entries(expected)) {
    const r = calculateFood({ adults: Number(n), style: "seated", starters: false });
    for (const [id, qty] of Object.entries(e)) {
      assert.equal(get(r, id).qty, qty, `${n} ${id}`);
      assert.equal(get(r, id).extra, 0, "plated dinners get no buffer");
    }
  }
});

test("cake sizes follow the post", () => {
  assert.equal(cakeFor(12), "one 9-inch round cake");
  assert.equal(cakeFor(14), "a quarter-sheet cake");
  assert.equal(cakeFor(24), "a quarter-sheet cake");
  assert.equal(cakeFor(40), "a half-sheet cake");
  assert.equal(cakeFor(100), "3 half-sheet cakes");
});

test("kids eat half the savory food but full dessert", () => {
  const r = calculateFood({ adults: 6, kids: 8, style: "seated", starters: false });
  assert.equal(r.adultEq, 10);
  assert.equal(get(r, "protein").qty, 5); // 10 x 8 oz
  assert.equal(get(r, "dessert").qty, 14);
  assert.equal(get(r, "juice").qty, 16);
  assert.equal(get(r, "ice").qty, 14);
});

test("buffet adds 10% to protein and starch only", () => {
  const r = calculateFood({ adults: 24, style: "buffet", starters: false });
  assert.equal(get(r, "protein").qty, 12);
  assert.equal(get(r, "protein").extra, 1.5); // 1.2 rounded up to 0.5 lb
  assert.equal(get(r, "starch").extra, 2); // 1.2 cups rounded up
  assert.equal(get(r, "veg").extra, 0);
});

test("starters before a meal are 5 bites and 1 oz cheese", () => {
  const r = calculateFood({ adults: 24, style: "buffet", starters: true });
  assert.equal(get(r, "starters").qty, 120);
  assert.equal(get(r, "cheese").qty, 1.5);
});

test("appetizers at a mealtime count as the meal; between meals as an afternoon party", () => {
  const meal = calculateFood({ adults: 20, style: "appetizers", time: "meal", hours: 3 });
  assert.equal(meal.mode, "grazing");
  assert.equal(get(meal, "bites").qty, 200);
  const aft = calculateFood({ adults: 20, style: "appetizers", time: "between", hours: 3 });
  assert.equal(aft.mode, "afternoon");
  assert.equal(get(aft, "bites").qty, 120);
  assert.equal(get(aft, "sweet").qty, 40);
});

test("long parties add 2 bites and 1 drink per adult per hour past 3", () => {
  const r = calculateFood({ adults: 10, style: "heavy", hours: 5, alcohol: true });
  assert.equal(get(r, "bites").qty, 140);
  assert.equal(get(r, "alcohol").qty, 40);
});

test("drinks: 2 per adult and a bottle of wine per 2 adults for 3 hours", () => {
  const r = calculateFood({ adults: 24, style: "seated", hours: 3, alcohol: true });
  assert.equal(get(r, "alcohol").qty, 48);
  assert.equal(get(r, "wine").qty, 12);
  assert.equal(get(r, "na").qty, 24);
  assert.equal(get(r, "coffee").qty, 2);
  const dry = calculateFood({ adults: 24, style: "seated", hours: 3, alcohol: false });
  assert.equal(get(dry, "alcohol"), undefined);
  assert.equal(get(dry, "na").qty, 48);
});

test("normalizeFoodInput clamps and defaults", () => {
  const i = normalizeFoodInput({ adults: "-5", kids: "abc", style: "x", hours: 99, time: "?" });
  assert.equal(i.adults, 0);
  assert.equal(i.kids, 0);
  assert.equal(i.style, "buffet");
  assert.equal(i.hours, 12);
  assert.equal(i.time, "meal");
  const empty = calculateFood({ adults: 0, kids: 0 });
  assert.equal(empty.guests, 0);
  assert.ok(empty.notes.length > 0);
});

test("shopping list is in store order and skips inner lines", () => {
  const list = shoppingList(calculateFood({ adults: 20, style: "buffet" }));
  const aisles = list.map((a) => a.aisle);
  assert.ok(aisles.indexOf("Produce") < aisles.indexOf("Meat"));
  assert.ok(aisles.indexOf("Drinks") < aisles.indexOf("Ice (morning of)"));
  const all = list.flatMap((a) => a.items).join("\n");
  assert.match(all, /11 lb raw boneless meat/); // 10 + 1 buffer
  assert.doesNotMatch(all, /as wine only/);
});

test("roundUp and fmt", () => {
  assert.equal(roundUp(2.25, 0.5), 2.5);
  assert.equal(roundUp(3, 0.5), 3);
  assert.equal(roundUp(0, 1), 0);
  assert.equal(fmt(2.5), "2.5");
  assert.equal(fmt(1200), "1,200");
});

/* Trays */

test("half tray ranges: buffet low end, plated high end", () => {
  assert.equal(halfTrayServes("protein", "main", "buffet"), 8);
  assert.equal(halfTrayServes("protein", "main", "plated"), 12);
  assert.equal(halfTrayServes("starch", "side", "buffet"), 10);
  assert.equal(halfTrayServes("starch", "main", "buffet"), 0);
});

test("every dish has at least one role and sane ranges", () => {
  for (const [k, d] of Object.entries(DISHES)) {
    assert.ok(d.main || d.side, k);
    for (const r of [d.main, d.side].filter(Boolean)) assert.ok(r[0] <= r[1] && r[0] > 0, k);
  }
});

test("50 guests, one main, buffet: 7 half trays of the main, 5 of each side", () => {
  const r = calculateTrays({
    guests: 50,
    service: "buffet",
    dishes: [
      { type: "protein", role: "main" },
      { type: "starch", role: "side" },
    ],
  });
  assert.equal(r.rows[0].halfTrays, 7);
  assert.equal(r.rows[0].mix, "3 full + 1 half");
  assert.equal(r.rows[1].halfTrays, 5);
  assert.equal(r.totalHalf, 12);
});

test("two mains split the headcount", () => {
  const r = calculateTrays({
    guests: 50,
    service: "buffet",
    dishes: [
      { type: "protein", role: "main" },
      { type: "pasta", role: "main" },
    ],
  });
  assert.equal(r.rows[0].servings, 25);
  assert.equal(r.rows[0].halfTrays, 4);
});

test("caterer override replaces the default", () => {
  const r = calculateTrays({ guests: 30, service: "buffet", dishes: [{ type: "protein", role: "main", custom: 6 }] });
  assert.equal(r.rows[0].serves, 6);
  assert.equal(r.rows[0].halfTrays, 5);
  assert.equal(r.rows[0].custom, true);
});

test("kids count half; invalid roles are fixed", () => {
  const r = calculateTrays({ guests: 20, kids: 10, dishes: [{ type: "veg", role: "main" }] });
  assert.equal(r.rows[0].role, "side");
  assert.equal(r.eaters, 25);
  const n = normalizeTrayInput({ dishes: [{ type: "nope" }, null] });
  assert.equal(n.dishes.length, 0);
});

test("traysLabel and halfTrayRange", () => {
  assert.equal(traysLabel(0), "none");
  assert.equal(traysLabel(1), "1 half");
  assert.equal(traysLabel(4), "2 full");
  assert.deepEqual(halfTrayRange(50, "protein", "main"), [5, 7]);
  assert.deepEqual(halfTrayRange(50, "starch", "side"), [4, 5]);
});
