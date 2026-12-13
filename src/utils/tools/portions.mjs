/**
 * Portion engine for /tools/party-food-calculator/ and
 * /tools/catering-tray-calculator/.
 *
 * Pure functions, no DOM. The same module renders the server-side default
 * result and runs in the browser, so the static HTML and the live tool can
 * never disagree.
 *
 * The per-person rules are the ones in the post
 * /blog/how-much-food-per-person-for-a-party/ (its chart and its 12/24/40
 * cheat sheets). If you change a number here, change the post too, or the
 * site contradicts itself. The tests pin the post's cheat-sheet values.
 */

/* ------------------------------------------------------------------ */
/* Per-person rules (from the post)                                    */
/* ------------------------------------------------------------------ */

export const RULES = {
  /** Bite-size pieces per adult when grazing is the meal (2 of them hearty). */
  bitesMeal: 10,
  hearty: 2,
  /** Bites per adult when a real meal follows. */
  bitesBeforeMeal: 5,
  /** Afternoon party, between meals: savory bites, sweet bites, cake. */
  bitesAfternoon: 6,
  sweetBitesAfternoon: 2,
  /** Grazing table, per adult. */
  cheeseOz: 2,
  cheeseOzBeforeMeal: 1,
  vegOz: 3,
  dipCups: 0.25,
  /** Guests per baguette on a grazing table (2 for 12, 4 for 24, 6 for 40). */
  guestsPerBaguette: 6.5,
  /** Seated or buffet meal, per adult. */
  proteinRawOz: 8,
  proteinCookedOz: 6,
  boneInRawOz: 10,
  starchCups: 0.5,
  vegCups: 0.75,
  saladCups: 1,
  rolls: 1,
  /** A large bag of salad greens is 5 to 6 cups. */
  cupsPerSaladBag: 6,
  /** Children under 10 eat half the savory food; full dessert and drinks. */
  kidFactor: 0.5,
  /** Buffets and grazing tables: about 10% extra on the dishes that vanish. */
  buffer: 0.1,
  /** Drinks. */
  alcoholicDrinksUpTo3h: 2,
  /** A bottle pours about 5 glasses; the post rounds to 1 bottle per 2 adults at 2 drinks each. */
  glassesPerBottleRounded: 4,
  iceLbPerGuest: 1,
  juiceCupsPerKid: 2,
  /** One 8-cup pot of coffee per 12 dinner guests. */
  guestsPerCoffeePot: 12,
};

export const STYLES = {
  appetizers: "Appetizers only",
  heavy: "Heavy appetizers as the meal",
  buffet: "Buffet meal",
  seated: "Seated dinner",
};

export const TIMES = {
  meal: "At a mealtime",
  between: "Between meals",
};

export const DEFAULT_FOOD_INPUT = {
  adults: 20,
  kids: 0,
  style: "buffet",
  hours: 3,
  time: "meal",
  alcohol: true,
  starters: true,
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const toInt = (v, min, max, fallback) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

/** Round up to the nearest step (0.5 lb, 1 cup, ...). Avoids float noise. */
export function roundUp(value, step = 1) {
  if (value <= 0) return 0;
  return Math.ceil(value / step - 1e-9) * step;
}

/** Normalize raw form input into a safe, complete input object. */
export function normalizeFoodInput(raw = {}) {
  const d = DEFAULT_FOOD_INPUT;
  return {
    adults: toInt(raw.adults ?? d.adults, 0, 1000, d.adults),
    kids: toInt(raw.kids ?? d.kids, 0, 1000, d.kids),
    style: Object.hasOwn(STYLES, raw.style) ? raw.style : d.style,
    hours: toInt(raw.hours ?? d.hours, 1, 12, d.hours),
    time: Object.hasOwn(TIMES, raw.time) ? raw.time : d.time,
    alcohol: raw.alcohol === undefined ? d.alcohol : Boolean(raw.alcohol),
    starters: raw.starters === undefined ? d.starters : Boolean(raw.starters),
  };
}

/** Pick a dessert to buy for `servings` slices (9-inch 12, quarter-sheet 24, half-sheet 48). */
export function cakeFor(servings) {
  if (servings <= 0) return "none";
  if (servings <= 12) return "one 9-inch round cake";
  if (servings <= 24) return "a quarter-sheet cake";
  if (servings <= 48) return "a half-sheet cake";
  const halves = Math.ceil(servings / 48);
  return `${halves} half-sheet cakes`;
}

/* ------------------------------------------------------------------ */
/* Party food calculator                                               */
/* ------------------------------------------------------------------ */

/**
 * @returns {{
 *   input: object,
 *   guests: number,
 *   adultEq: number,
 *   mode: "grazing"|"afternoon"|"meal",
 *   effectiveStyle: string,
 *   notes: string[],
 *   groups: { id: string, title: string, items: { id: string, label: string, qty: number, unit: string, extra: number, note?: string }[] }[]
 * }}
 */
export function calculateFood(raw) {
  const input = normalizeFoodInput(raw);
  const { adults, kids, hours, alcohol } = input;
  const guests = adults + kids;
  // Savory food: kids count as half an adult.
  const adultEq = adults + kids * RULES.kidFactor;
  const notes = [];

  // Which rule set applies. "Appetizers only" at a mealtime is a meal:
  // guests arrive hungry, so it uses the grazing-as-meal portions.
  let mode;
  if (input.style === "heavy") mode = "grazing";
  else if (input.style === "appetizers") {
    mode = input.time === "meal" ? "grazing" : "afternoon";
    if (input.time === "meal") {
      notes.push(
        "Appetizers at a mealtime are dinner, whatever the invitation says. The tool counts them as heavy appetizers: 10 bites per adult.",
      );
    }
  } else mode = "meal";

  const isBuffetLike = input.style !== "seated"; // buffet + grazing get the 10%
  const bufferOf = (q) => (isBuffetLike ? q * RULES.buffer : 0);

  // Long parties: guests keep grazing. The base portions cover about 3 hours;
  // add 2 bites per adult for each hour beyond that (grazing modes only).
  const extraHours = Math.max(0, hours - 3);

  const groups = [];
  const item = (id, label, qty, unit, extra = 0, note) => ({ id, label, qty, unit, extra, ...(note ? { note } : {}) });

  if (mode === "grazing" || mode === "afternoon") {
    const perAdult =
      (mode === "grazing" ? RULES.bitesMeal : RULES.bitesAfternoon) + 2 * extraHours;
    const bites = Math.ceil(adultEq * perAdult);
    const items = [
      item("bites", "Bite-size savory pieces", bites, "pieces", 0,
        mode === "grazing"
          ? `${perAdult} per adult, half for kids`
          : `${perAdult} per adult, half for kids: guests have eaten`),
    ];
    if (mode === "grazing") {
      const hearty = Math.ceil(adultEq * RULES.hearty);
      items.push(
        item("hearty", "Hearty bites (skewers, sliders), inside that total", hearty, "pieces", Math.ceil(bufferOf(hearty)), "2 of every 10"),
        item("cheese", "Cheese", roundUp((adultEq * RULES.cheeseOz) / 16, 0.5), "lb", 0, "2 oz per adult"),
        item("veg", "Vegetables or fruit", roundUp((adultEq * RULES.vegOz) / 16, 0.5), "lb", 0, "3 oz per adult"),
        item("bread", "Bread or crackers", Math.max(1, Math.round(adultEq / RULES.guestsPerBaguette)), "baguettes", 0, "or a box of crackers each"),
        item("dip", "Dip", roundUp(adultEq * RULES.dipCups, 1), "cups", roundUp(bufferOf(adultEq * RULES.dipCups), 0.5), "1/4 cup per adult"),
      );
    }
    groups.push({ id: "bites", title: mode === "grazing" ? "Appetizers (the meal)" : "Appetizers", items });
  } else {
    // Meal: buffet or seated.
    const items = [];
    if (input.starters) {
      items.push(
        item("starters", "Appetizers before the meal", Math.ceil(adultEq * RULES.bitesBeforeMeal), "pieces", 0, "5 per adult, because dinner follows"),
        item("cheese", "Cheese for the board", roundUp((adultEq * RULES.cheeseOzBeforeMeal) / 16, 0.5), "lb", 0, "1 oz per adult"),
      );
      groups.push({ id: "starters", title: "Before the meal", items: [...items] });
      items.length = 0;
    }
    const proteinLb = roundUp((adultEq * RULES.proteinRawOz) / 16, 0.5);
    const starch = roundUp(adultEq * RULES.starchCups, 1);
    const salad = roundUp(adultEq * RULES.saladCups, 1);
    groups.push({
      id: "meal",
      title: input.style === "seated" ? "Seated dinner" : "Buffet",
      items: [
        item("protein", "Raw boneless meat or poultry", proteinLb, "lb", roundUp(bufferOf(proteinLb), 0.5),
          `8 oz raw per adult (6 oz cooked). Bone-in: ${roundUp((adultEq * RULES.boneInRawOz) / 16, 0.5)} lb`),
        item("starch", "Cooked starch (rice, potatoes, pasta)", starch, "cups", roundUp(bufferOf(starch), 1), "1/2 cup per adult"),
        item("veg", "Cooked vegetables", roundUp(adultEq * RULES.vegCups, 1), "cups", 0, "3/4 cup per adult"),
        item("salad", "Salad greens", salad, "cups", 0, `about ${Math.max(1, Math.ceil(salad / RULES.cupsPerSaladBag))} large bags`),
        item("rolls", "Rolls (or 2 slices of bread each)", Math.ceil(adultEq * RULES.rolls), "rolls"),
      ],
    });
  }

  // Dessert: kids count fully.
  const sweets = [];
  if (mode === "afternoon") {
    sweets.push(item("sweet", "Sweet bites besides the cake", Math.ceil(guests * RULES.sweetBitesAfternoon), "pieces", 0, "2 per guest"));
  }
  sweets.push(item("dessert", "Dessert portions", guests, "servings", 0, cakeFor(guests)));
  groups.push({ id: "dessert", title: "Dessert", items: sweets });

  // Drinks.
  const drinks = [];
  if (alcohol && adults > 0) {
    const perAdult = RULES.alcoholicDrinksUpTo3h + extraHours;
    const total = adults * perAdult;
    drinks.push(
      item("alcohol", "Alcoholic drinks", total, "drinks", 0, `${perAdult} per adult`),
      item("wine", "as wine only", Math.ceil(total / RULES.glassesPerBottleRounded), "bottles", 0, "1 bottle per 2 adults at 2 drinks each"),
    );
  }
  const naPerAdult = alcohol ? 1 + extraHours : 2 + extraHours;
  if (adults > 0) {
    drinks.push(item("na", "Non-alcoholic drinks for adults", adults * naPerAdult, "drinks", 0, alcohol ? "at least 1 each" : `${naPerAdult} each, since there is no bar`));
  }
  if (kids > 0) {
    drinks.push(item("juice", "Juice or soft drinks for kids", kids * RULES.juiceCupsPerKid, "cups", 0, "2 per child"));
  }
  drinks.push(item("ice", "Ice", guests * RULES.iceLbPerGuest, "lb", 0, "1 lb per guest, bought the morning of"));
  if (mode === "meal" && adults > 0) {
    drinks.push(item("coffee", "Coffee after the meal", Math.ceil(adults / RULES.guestsPerCoffeePot), "pots (8 cups)", 0, "1 pot per 12 adults"));
  }
  groups.push({ id: "drinks", title: "Drinks and ice", items: drinks });

  // Paper goods. Host rule of thumb: guests set a cup down and take a new one.
  const plates =
    mode === "meal"
      ? [item("plates", "Dinner plates", guests, "plates"), item("small", "Small plates (starters, dessert)", guests * (input.starters ? 2 : 1), "plates")]
      : [item("small", "Small plates", guests * 3, "plates", 0, "2 for bites, 1 for dessert")];
  groups.push({
    id: "paper",
    title: "Plates, cups and napkins",
    items: [
      ...plates,
      item("cups", "Cups", guests * 3, "cups", 0, "3 per guest; people lose them"),
      item("napkins", "Napkins", guests * 3, "napkins", 0, "3 per guest"),
    ],
  });

  if (guests === 0) notes.push("Add at least one guest, including yourself.");

  return { input, guests, adultEq, mode, effectiveStyle: input.style, notes, groups };
}

/** Format a quantity: 2.5, 12, 0.5. No trailing .0 */
export function fmt(n) {
  if (!Number.isFinite(n)) return "0";
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? r.toLocaleString("en-US") : r.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

/** Store-ordered shopping list (produce, dairy, meat, bakery, drinks, ice, paper). */
const AISLE = {
  veg: "Produce", salad: "Produce",
  cheese: "Dairy",
  protein: "Meat",
  bites: "Appetizers", hearty: "Appetizers", starters: "Appetizers", dip: "Appetizers",
  starch: "Pantry",
  bread: "Bakery", rolls: "Bakery", dessert: "Bakery", sweet: "Bakery",
  alcohol: "Drinks", wine: "Drinks", na: "Drinks", juice: "Drinks", coffee: "Drinks",
  ice: "Ice (morning of)",
  plates: "Paper goods", small: "Paper goods", cups: "Paper goods", napkins: "Paper goods",
};
const AISLE_ORDER = ["Produce", "Dairy", "Meat", "Pantry", "Appetizers", "Bakery", "Drinks", "Ice (morning of)", "Paper goods"];

/** How each line reads on a shopping list. */
const SHOP = {
  bites: (q) => `${q} bite-size savory pieces`,
  starters: (q) => `${q} appetizer pieces`,
  cheese: (q) => `${q} lb cheese`,
  veg: (q, it, r) => (r.mode === "meal" ? `Vegetables for ${q} cups cooked` : `${q} lb vegetables or fruit`),
  dip: (q) => `${q} cups dip`,
  bread: (q) => `${q} baguettes, or boxes of crackers`,
  protein: (q) => `${q} lb raw boneless meat or poultry`,
  starch: (q) => `Rice, potatoes or pasta for ${q} cups cooked`,
  salad: (q, it) => `${it.note.replace(/^about /, "")} of salad greens (${q} cups)`,
  rolls: (q) => `${q} rolls`,
  sweet: (q) => `${q} sweet bites`,
  dessert: (q, it) => `${it.note.charAt(0).toUpperCase()}${it.note.slice(1)}, or ${q} dessert portions`,
  alcohol: (q, it, r) => {
    const wine = r.groups.flatMap((g) => g.items).find((i) => i.id === "wine");
    return `${q} alcoholic drinks${wine ? ` (all wine: ${fmt(wine.qty)} bottles)` : ""}`;
  },
  na: (q) => `${q} non-alcoholic drinks`,
  juice: (q) => `${q} cups juice for kids`,
  coffee: (q) => `Coffee for ${q} ${q === "1" ? "pot" : "pots"}`,
  ice: (q) => `${q} lb ice`,
  plates: (q) => `${q} dinner plates`,
  small: (q) => `${q} small plates`,
  cups: (q) => `${q} cups`,
  napkins: (q) => `${q} napkins`,
};

export function shoppingList(result) {
  const byAisle = new Map(AISLE_ORDER.map((a) => [a, []]));
  for (const g of result.groups) {
    for (const it of g.items) {
      if (it.id === "hearty" || it.id === "wine") continue; // inside another line
      if (!it.qty) continue;
      const aisle = AISLE[it.id] ?? "Other";
      if (!byAisle.has(aisle)) byAisle.set(aisle, []);
      const q = fmt(it.qty + (it.extra || 0));
      const phrase = SHOP[it.id];
      byAisle.get(aisle).push(phrase ? phrase(q, it, result) : `${q} ${it.unit} ${it.label.toLowerCase()}`);
    }
  }
  return [...byAisle.entries()].filter(([, v]) => v.length).map(([aisle, items]) => ({ aisle, items }));
}

/* ------------------------------------------------------------------ */
/* Catering trays                                                      */
/* ------------------------------------------------------------------ */

/**
 * Standard US steam-table (hotel) pans. Disposable aluminum "trays" are sized
 * to the same openings. Inches are outside rim sizes; quarts are brimful.
 * Source: WebstaurantStore product specs for 2 1/2" pans
 * (full 20 3/4 x 12 3/4 in, 8.3 qt; half 12 3/4 x 10 1/2 in, 4.3 qt).
 */
export const PANS = {
  full: { name: "Full tray", inches: "20 3/4 x 12 3/4", shallowQt: 8.3, deepQt: 14 },
  half: { name: "Half tray", inches: "12 3/4 x 10 3/8", shallowQt: 4.3, deepQt: 7 },
};

/**
 * People one HALF tray feeds, by dish type and role, as a [low, high] range.
 * A full tray feeds twice as many. Basis: caterers' published tray guides
 * (8 to 12 as a main and 10 to 15 as a side for a standard half tray),
 * narrowed per dish where caterers publish counts. `null` = not a sensible
 * role for that dish.
 */
export const DISHES = {
  protein: { label: "Chicken, meat or fish entree", main: [8, 12], side: null },
  pasta: { label: "Baked pasta, ziti, mac and cheese", main: [8, 12], side: [12, 18] },
  lasagna: { label: "Lasagna, enchiladas (cut pieces)", main: [6, 9], side: [10, 12] },
  wings: { label: "Chicken wings", main: [5, 7], side: [7, 10] },
  starch: { label: "Rice, potatoes, beans", main: null, side: [10, 15] },
  veg: { label: "Vegetables", main: null, side: [10, 15] },
  salad: { label: "Green salad", main: [5, 8], side: [10, 15] },
};

export const SERVICE = {
  buffet: "Buffet (guests serve themselves)",
  plated: "Plated or staff-served",
};

export const DEFAULT_TRAY_INPUT = {
  guests: 50,
  kids: 0,
  service: "buffet",
  dishes: [
    { type: "protein", role: "main", custom: 0 },
    { type: "pasta", role: "main", custom: 0 },
    { type: "starch", role: "side", custom: 0 },
    { type: "veg", role: "side", custom: 0 },
    { type: "salad", role: "side", custom: 0 },
  ],
};

export function normalizeTrayInput(raw = {}) {
  const d = DEFAULT_TRAY_INPUT;
  const dishes = Array.isArray(raw.dishes) ? raw.dishes : d.dishes;
  return {
    guests: toInt(raw.guests ?? d.guests, 0, 2000, d.guests),
    kids: toInt(raw.kids ?? d.kids, 0, 2000, d.kids),
    service: Object.hasOwn(SERVICE, raw.service) ? raw.service : d.service,
    dishes: dishes
      .filter((x) => x && Object.hasOwn(DISHES, x.type))
      .slice(0, 12)
      .map((x) => {
        const def = DISHES[x.type];
        let role = x.role === "side" ? "side" : "main";
        if (!def[role]) role = role === "main" ? "side" : "main";
        return { type: x.type, role, custom: toInt(x.custom ?? 0, 0, 200, 0) };
      }),
  };
}

/** Servings one half tray gives for a dish, given the service style. */
export function halfTrayServes(type, role, service) {
  const range = DISHES[type]?.[role];
  if (!range) return 0;
  // Buffet: guests serve themselves and take more, so plan the low end.
  // Plated: staff portion it, so the high end holds.
  return service === "plated" ? range[1] : range[0];
}

/** "3 full + 1 half" from a count of half trays. */
export function traysLabel(halfTrays) {
  const full = Math.floor(halfTrays / 2);
  const half = halfTrays % 2;
  const parts = [];
  if (full) parts.push(`${full} full`);
  if (half) parts.push(`${half} half`);
  return parts.length ? parts.join(" + ") : "none";
}

/**
 * Trays per dish. Mains split the headcount between them (two mains are not
 * two full portions; guests take some of each). Every side is counted for
 * every guest. Kids under 10 count as half. A buffet already plans the low
 * end of each range, which is the buffet's extra; no second buffer on top.
 */
export function calculateTrays(raw) {
  const input = normalizeTrayInput(raw);
  const { guests, kids, service, dishes } = input;
  const eaters = guests + kids * RULES.kidFactor;
  const mainCount = dishes.filter((x) => x.role === "main").length;

  const rows = dishes.map((dish) => {
    const def = DISHES[dish.type];
    const serves = dish.custom > 0 ? dish.custom : halfTrayServes(dish.type, dish.role, service);
    const servings =
      dish.role === "main" ? eaters / Math.max(1, mainCount) : eaters;
    const halfTrays = serves > 0 && servings > 0 ? Math.ceil(servings / serves - 1e-9) : 0;
    return {
      ...dish,
      label: def.label,
      serves,
      custom: dish.custom > 0,
      servings: Math.ceil(servings - 1e-9),
      halfTrays,
      fullTrays: Math.ceil(halfTrays / 2),
      mix: traysLabel(halfTrays),
    };
  });

  const totalHalf = rows.reduce((s, r) => s + r.halfTrays, 0);
  return {
    input,
    eaters,
    mainCount,
    rows,
    totalHalf,
  };
}

/** Half trays one dish needs for `n` people, as [fewest, most], for quick answers. */
export function halfTrayRange(n, type, role) {
  const range = DISHES[type]?.[role];
  if (!range || n <= 0) return [0, 0];
  return [Math.ceil(n / range[1] - 1e-9), Math.ceil(n / range[0] - 1e-9)];
}
