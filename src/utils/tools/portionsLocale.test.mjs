import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateFood, shoppingList, fmt, STYLES, TIMES } from "./portions.mjs";
import {
  FOOD_LOCALES,
  FOOD_TEXT,
  calculateFoodFor,
  fmtFor,
  itemOf,
  quickFacts,
  roundUpTo,
  shoppingListFor,
  summaryFor,
} from "./portionsLocale.mjs";
import { renderCourses, renderShopping, summaryLine } from "../../components/tools/food/foodView.js";

const TRANSLATED = FOOD_LOCALES.filter((l) => l !== "en");

// Every combination the form can produce (hours 1..8).
const INPUTS = [];
for (const style of Object.keys(STYLES))
  for (const time of Object.keys(TIMES))
    for (const hours of [1, 3, 5, 8])
      for (const [adults, kids] of [[0, 0], [1, 0], [20, 0], [26, 4], [0, 3], [137, 12]])
        for (const alcohol of [true, false])
          for (const starters of [true, false]) INPUTS.push({ adults, kids, style, time, hours, alcohol, starters });

test("English is portions.mjs unchanged", () => {
  for (const raw of INPUTS) {
    assert.deepEqual(calculateFoodFor(raw, "en"), calculateFood(raw));
    assert.deepEqual(shoppingListFor(calculateFood(raw), "en"), shoppingList(calculateFood(raw)));
  }
  assert.equal(fmtFor(1234.56, "en"), fmt(1234.56));
});

test("English result HTML is the same as before the i18n change", () => {
  const r = calculateFood({ adults: 26, kids: 4, style: "buffet", hours: 4 });
  assert.equal(summaryLine(r), "26 adults and 4 kids, buffet meal, 4 hours");
  assert.match(renderCourses(r), /\+[\d.]+ buffer<\/span>/);
  assert.match(renderShopping(r), /Quantities include the 10% buffer where it applies\./);
  assert.match(renderShopping(r), /Ice \(morning of\)/);
});

test("every locale has the same keys as English for styles and times", () => {
  for (const l of TRANSLATED) {
    assert.deepEqual(Object.keys(FOOD_TEXT[l].styles), Object.keys(STYLES), l);
    assert.deepEqual(Object.keys(FOOD_TEXT[l].times), Object.keys(TIMES), l);
    assert.deepEqual(Object.keys(FOOD_TEXT[l].styleHelp), Object.keys(STYLES), l);
    assert.deepEqual(Object.keys(FOOD_TEXT[l].form), Object.keys(FOOD_TEXT.en.form), l);
  }
});

test("translated results keep the shape and counts, with text and units for every line", () => {
  for (const l of TRANSLATED) {
    for (const raw of INPUTS) {
      const en = calculateFood(raw);
      const r = calculateFoodFor(raw, l);
      assert.equal(r.mode, en.mode);
      assert.deepEqual(r.groups.map((g) => g.id), en.groups.map((g) => g.id));
      for (const g of r.groups) {
        assert.ok(g.title, `${l} group ${g.id}`);
        assert.ok(g.items.length > 0, `${l} group ${g.id} is empty`);
        for (const it of g.items) {
          assert.ok(it.label && it.unit, `${l} ${it.id}: label/unit`);
          assert.ok(Number.isFinite(it.qty) && it.qty >= 0, `${l} ${it.id}: qty`);
          assert.ok(Number.isFinite(it.extra) && it.extra >= 0, `${l} ${it.id}: extra`);
          assert.doesNotMatch(`${it.label} ${it.note ?? ""} ${it.unit}`, /undefined|NaN|\blb\b|\boz\b|cups?\b/, `${l} ${it.id}`);
        }
      }
      // Counts that are not weights stay the same as English.
      for (const id of ["bites", "hearty", "starters", "bread", "rolls", "sweet", "dessert", "alcohol", "wine", "na", "plates", "small", "cups", "napkins"]) {
        assert.equal(itemOf(r, id)?.qty, itemOf(en, id)?.qty, `${l} ${id}`);
      }
      assert.equal(r.notes.length, en.notes.length, `${l} notes`);
      const list = shoppingListFor(r, l);
      for (const a of list) for (const t of a.items) assert.doesNotMatch(t, /undefined|NaN/, `${l}: ${t}`);
      assert.doesNotMatch(renderCourses(r, l) + renderShopping(r, l) + summaryFor(r, l), /undefined|NaN/);
    }
  }
});

test("metric quantities: buffet for 20 adults", () => {
  const r = calculateFoodFor({ adults: 20, style: "buffet", hours: 3, starters: false }, "de");
  assert.deepEqual([itemOf(r, "protein").qty, itemOf(r, "protein").extra], [4, 0.4]); // 200 g each + 10 %
  assert.deepEqual([itemOf(r, "starch").qty, itemOf(r, "starch").extra], [1.2, 0.2]); // 60 g dry, buffer rounded up
  assert.equal(itemOf(r, "veg").qty, 3); // 150 g
  assert.equal(itemOf(r, "salad").qty, 4); // 1 head per 6
  assert.equal(itemOf(r, "ice").qty, 10); // 0.5 kg per guest
  assert.equal(itemOf(r, "coffee").qty, 2); // 1 l per 12 adults
  assert.equal(itemOf(r, "protein").unit, "kg");
  const seated = calculateFoodFor({ adults: 20, style: "seated", hours: 3 }, "fr");
  assert.equal(itemOf(seated, "protein").extra, 0); // a seated dinner has no buffer
});

test("kids count half for savory food, fully for juice and ice", () => {
  const r = calculateFoodFor({ adults: 0, kids: 4, style: "buffet", hours: 3, starters: false }, "pt-br");
  assert.equal(itemOf(r, "protein").qty, 0.4);
  assert.equal(itemOf(r, "juice").qty, 2);
  assert.equal(itemOf(r, "ice").qty, 2);
});

test("local number format and local cakes", () => {
  assert.equal(fmtFor(2.5, "de"), "2,5");
  assert.equal(fmtFor(2.5, "fr"), "2,5");
  assert.equal(fmtFor(1200, "pt-br"), "1.200");
  assert.equal(fmtFor(3, "de"), "3");
  assert.equal(FOOD_TEXT["pt-br"].cake(30), "um bolo de 3 kg");
  assert.equal(FOOD_TEXT.de.cake(30), "2 Bleche Kuchen");
  assert.equal(FOOD_TEXT.fr.cake(20), "un gâteau en plaque de 24 parts");
  assert.equal(roundUpTo(0.30000000000000004, 0.1), 0.3);
  assert.equal(roundUpTo(4 * 0.1, 0.1), 0.4);
});

test("quickFacts feeds the translated pages' copy", () => {
  for (const l of TRANSLATED) {
    const q = quickFacts(50, l);
    assert.equal(q.bites, 500);
    assert.equal(q.meat, 11); // 10 kg + 1 kg buffer
    assert.equal(q.wine, 25);
    for (const v of Object.values(q)) assert.notEqual(v, undefined);
  }
});

test("quickFacts in English feeds the English page's table", async () => {
  const { cakeFor } = await import("./portions.mjs");
  const q = quickFacts(50, "en");
  assert.equal(q.bites, 500);
  assert.equal(q.cake, cakeFor(50));
  assert.equal(q.lettuce, 50); // cups of salad in English
  for (const k of ["bites", "meat", "starch", "veg", "rolls", "alcohol", "wine", "ice"]) assert.equal(typeof q[k], "number", k);
});
