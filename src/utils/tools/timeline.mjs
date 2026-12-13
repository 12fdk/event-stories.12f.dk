/**
 * Party timeline generator (/tools/party-timeline-generator/).
 *
 * Pure functions, shared by the server-rendered default and the client
 * script. Times are minutes after midnight; durations are minutes.
 *
 * A party type is an ordered list of segments. Each segment has a minimum
 * length (`min`) and a share of the spare time (`weight`). Optional items
 * (cake, speeches, games, gifts) switch their segment on or off; `unless`
 * shows a segment only when an item is off (dessert when there is no cake).
 * The party length is split so the segments fill it exactly, in 5-minute
 * steps. Setup runs before the start, cleanup after the end.
 *
 * The orders and durations are our own planning defaults, kept in line with
 * the blog guides (baby shower: food before gifts, gifts before games;
 * surprise: guests in 45 minutes before the guest of honor; first birthday:
 * a hard stop on the cake, done before the next nap).
 */

export const ITEMS = ["cake", "speeches", "games", "gifts"];

export const ITEM_LABELS = {
  cake: "Cake",
  speeches: "Speeches or toasts",
  games: "Games",
  gifts: "Opening gifts",
};

export const STEP = 5;
export const MIN_LENGTH = 60;
export const MAX_LENGTH = 480;
export const LENGTH_OPTIONS = [60, 90, 120, 150, 180, 210, 240, 300, 360];
export const BUFFER = 15;

/**
 * @typedef {{ key: string, title: string, note: string, min: number, weight: number, item?: string, unless?: string }} Segment
 */

export const PARTY_TYPES = [
  {
    id: "kids-birthday",
    label: "Kids' birthday party",
    length: 120,
    setup: 60,
    cleanup: 45,
    items: { cake: true, speeches: false, games: true, gifts: true },
    setupNote: "Decorations up, tables set, games laid out, food prepped. Put a gift table by the door.",
    cleanupNote: "Trash bags out, leftovers in the fridge, lost-and-found by the door for parents who come back.",
    segments: [
      { key: "arrive", title: "Guests arrive, free play", note: "Have one easy activity out for early arrivals. Greet parents and ask who is staying and who is picking up.", min: 15, weight: 1 },
      { key: "games", item: "games", title: "Games", note: "Two or three short games beat one long one. Start with the most active one, while the energy is high.", min: 20, weight: 1 },
      { key: "food", title: "Food", note: "Kids eat fast. Check the allergy notes before the food goes out.", min: 20, weight: 0.5 },
      { key: "speeches", item: "speeches", title: "A few words from the parents", note: "Thirty seconds of thanks while everyone is gathered for the cake. Kids won't sit through more.", min: 5, weight: 0 },
      { key: "cake", item: "cake", title: "Cake and the birthday song", note: "Candles, song, photos, then cut and serve straight away.", min: 15, weight: 0 },
      { key: "gifts", item: "gifts", title: "Presents", note: "Open them now or after the party. If now, someone writes down who gave what.", min: 15, weight: 0 },
      { key: "play", title: "Free play", note: "Unstructured time. Kids are happy to just play.", min: 0, weight: 1 },
      { key: "goodbye", title: "Goodbyes and party bags", note: "Party bags by the door. Pickup time was on the invitation, so parents arrive now.", min: 10, weight: 0 },
    ],
  },
  {
    id: "first-birthday",
    label: "First birthday",
    length: 90,
    setup: 60,
    cleanup: 45,
    items: { cake: true, speeches: false, games: false, gifts: true },
    setupNote: "Start the party 30 to 60 minutes after a nap. Set up while the baby sleeps: food, a photo corner, a quiet corner with a blanket.",
    cleanupNote: "Baby to bed or to the next nap first. Cleanup can wait half an hour.",
    segments: [
      { key: "arrive", title: "Guests arrive", note: "The birthday child is rested and fed. Let them warm up to the room on a lap.", min: 15, weight: 1 },
      { key: "play", title: "Play and mingle", note: "Keep the quiet corner free for when it gets loud.", min: 15, weight: 1 },
      { key: "games", item: "games", title: "A short activity", note: "Bubbles or a music circle. One-year-olds don't do rules, so keep it short.", min: 10, weight: 0 },
      { key: "food", title: "Food", note: "Adults and older kids eat. Small, soft pieces for the little ones, and no honey for babies under 12 months.", min: 20, weight: 0.5 },
      { key: "speeches", item: "speeches", title: "A short thank-you toast", note: "The parents thank everyone for the first year. Grandparents often want a word too: keep it to two.", min: 10, weight: 0 },
      { key: "cake", item: "cake", title: "Cake, song and smash-cake photos", note: "A hard stop: the cake happens at this time even if the day ran late.", min: 15, weight: 0 },
      { key: "gifts", item: "gifts", title: "Presents", note: "Many families open them after everyone leaves, when the child is rested.", min: 15, weight: 0 },
      { key: "goodbye", title: "Wind-down and goodbyes", note: "Everyone out before the next nap.", min: 10, weight: 0 },
    ],
  },
  {
    id: "adult-party",
    label: "Adult birthday or house party",
    length: 240,
    setup: 90,
    cleanup: 60,
    items: { cake: true, speeches: true, games: false, gifts: false },
    setupNote: "Furniture moved, drinks chilled, playlist on, food that can sit out is out. Clear a spot for coats and gifts.",
    cleanupNote: "Bottles and trash first, food in the fridge, dishes in the morning if you must.",
    segments: [
      { key: "arrive", title: "Guests arrive, drinks", note: "People trickle in over the first hour. Drinks and something to nibble are out from the start.", min: 45, weight: 1 },
      { key: "food", title: "Food is served", note: "Say it out loud so people know they can start.", min: 45, weight: 1 },
      { key: "speeches", item: "speeches", title: "Toast or short speech", note: "One or two toasts of 2 to 3 minutes. Do it while everyone is still in the room.", min: 10, weight: 0 },
      { key: "cake", item: "cake", title: "Cake", note: "Right after the toast, so the room is already gathered.", min: 15, weight: 0 },
      { key: "games", item: "games", title: "Games or an activity", note: "Optional by design. Some guests will just keep talking, and that's fine.", min: 30, weight: 0.5 },
      { key: "gifts", item: "gifts", title: "Gifts", note: "Open them with the group only if it's that kind of party. Otherwise use a gift table and open them later.", min: 15, weight: 0 },
      { key: "mingle", title: "Music and mingling", note: "The part of the party nobody needs to plan.", min: 0, weight: 2 },
      { key: "winddown", title: "Wind-down", note: "Put out coffee and water and stop refilling the bar. People take the hint.", min: 30, weight: 0 },
    ],
  },
  {
    id: "surprise",
    label: "Surprise party",
    length: 180,
    setup: 90,
    cleanup: 60,
    items: { cake: true, speeches: true, games: false, gifts: false },
    setupNote: "Set up somewhere the guest of honor won't pass. One person owns the cover story and confirms where they are.",
    cleanupNote: "The guest of honor goes home happy. Your co-planner helps you clear up.",
    segments: [
      { key: "arrive", title: "Guests arrive and get ready", note: "Everyone in place 45 minutes before the guest of honor. Park out of sight, phones on silent, nobody posts.", min: 45, weight: 0 },
      { key: "reveal", title: "Surprise! The guest of honor arrives", note: "Lights up, everyone ready. Have a plan B if they run late: the cake stays in the fridge.", min: 10, weight: 0 },
      { key: "cake", item: "cake", title: "Cake and candles", note: "Straight after the reveal, while everyone is together.", min: 15, weight: 0 },
      { key: "speeches", item: "speeches", title: "First toast", note: "Short and warm. Longer speeches can come later.", min: 10, weight: 0 },
      { key: "food", title: "Food and drinks", note: "Now the party is an ordinary party.", min: 30, weight: 1 },
      { key: "games", item: "games", title: "Games or an activity", note: "A photo slideshow or a memory jar fits a surprise better than party games.", min: 20, weight: 0 },
      { key: "gifts", item: "gifts", title: "Gifts or cards", note: "If you set a gift rule, this is short: cards and one group gift.", min: 15, weight: 0 },
      { key: "mingle", title: "Mingling", note: "Let the guest of honor do the rounds.", min: 0, weight: 2 },
      { key: "winddown", title: "Wind-down", note: "Coffee out, music down.", min: 20, weight: 0 },
    ],
  },
  {
    id: "baby-shower",
    label: "Baby shower",
    length: 180,
    setup: 60,
    cleanup: 45,
    items: { cake: true, speeches: false, games: true, gifts: true },
    setupNote: "Food, music and decorations. Put the gift table by the entrance and a comfortable chair for the parent-to-be.",
    cleanupNote: "Help carry the gifts to the car first. Keep the list of who gave what with the gifts.",
    segments: [
      { key: "arrive", title: "Guests arrive and mingle", note: "Welcome, a drink in hand, introductions between the two sides of the family.", min: 30, weight: 1 },
      { key: "food", title: "Food is served", note: "Food before gifts: nobody wants to eat while presents are being opened.", min: 30, weight: 1 },
      { key: "speeches", item: "speeches", title: "A few words for the parents-to-be", note: "One host speaks briefly. Keep it to a couple of minutes.", min: 10, weight: 0 },
      { key: "gifts", item: "gifts", title: "Gift opening", note: "The main event. One gift at a time; someone writes down who gave what for the thank-you notes.", min: 30, weight: 0.5 },
      { key: "games", item: "games", title: "A game or two", note: "Gifts before games. Keep them light and optional.", min: 20, weight: 0.5 },
      { key: "cake", item: "cake", title: "Cake and group photo", note: "Gather everyone once for the cake and the photo.", min: 15, weight: 0 },
      { key: "winddown", title: "Wrap up and thank guests", note: "The parent-to-be will be tired. End on time.", min: 15, weight: 0 },
    ],
  },
  {
    id: "dinner-party",
    label: "Dinner party",
    length: 210,
    setup: 150,
    cleanup: 45,
    items: { cake: false, speeches: true, games: false, gifts: false },
    setupNote: "Most cooking done ahead; the table set; the oven timed so the main is ready when you sit down.",
    cleanupNote: "Twenty minutes if you cleared as you went: plates in the dishwasher, leftovers away.",
    segments: [
      { key: "arrive", title: "Guests arrive, drinks and a small bite", note: "Keep the bites light so people still want dinner.", min: 30, weight: 0.5 },
      { key: "dinner", title: "Sit down: the main course", note: "This time is fixed. The rest of the evening bends around it.", min: 60, weight: 1 },
      { key: "speeches", item: "speeches", title: "Toast", note: "Between the main and dessert, while glasses are full.", min: 10, weight: 0 },
      { key: "cake", item: "cake", title: "Cake and dessert", note: "Candles, song, then dessert at the table.", min: 20, weight: 0 },
      { key: "dessert", unless: "cake", title: "Dessert", note: "Made ahead, so you stay at the table.", min: 20, weight: 0 },
      { key: "games", item: "games", title: "A game at the table", note: "A card or quiz game keeps a long evening going.", min: 30, weight: 0 },
      { key: "gifts", item: "gifts", title: "Gifts", note: "At the table, after dessert.", min: 15, weight: 0 },
      { key: "coffee", title: "Coffee and conversation", note: "Putting out coffee tells guests the evening is winding down.", min: 15, weight: 1 },
    ],
  },
];

export const DEFAULT_TYPE = "kids-birthday";
export const DEFAULT_START = 14 * 60;

export function partyType(id) {
  return PARTY_TYPES.find((t) => t.id === id) ?? PARTY_TYPES.find((t) => t.id === DEFAULT_TYPE);
}

/** Default items of a type, as a fresh object. */
export function defaultItems(typeId) {
  return { ...partyType(typeId).items };
}

/** "14:30" → 870. Anything else → `fallback`. */
export function parseTime(value, fallback = DEFAULT_START) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(value ?? "").trim());
  if (!m) return fallback;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return fallback;
  return h * 60 + min;
}

/** Minutes after midnight → "14:30" (24h) or "2:30 PM" (12h). Wraps past midnight. */
export function formatTime(minutes, h24 = false) {
  const t = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const m = String(t % 60).padStart(2, "0");
  if (h24) return `${String(h).padStart(2, "0")}:${m}`;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${h < 12 ? "AM" : "PM"}`;
}

/** "2 h 30 min", "45 min", "3 h". */
export function formatDuration(minutes) {
  const n = Math.max(0, Math.round(minutes));
  const h = Math.floor(n / 60);
  const m = n % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Party length in minutes, clamped and on the 5-minute grid. */
export function normalizeLength(value, fallback = 120) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  const r = Math.round(n / STEP) * STEP;
  return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, r));
}

const down = (n) => Math.floor(n / STEP + 1e-9) * STEP;

/** The segments of a type that apply with these items. */
export function activeSegments(typeId, items = {}) {
  const t = partyType(typeId);
  const on = (k) => Boolean(items?.[k]);
  return t.segments.filter((s) => (s.item ? on(s.item) : true) && (s.unless ? !on(s.unless) : true));
}

/**
 * Split `length` minutes over the segments: each gets its minimum, the rest
 * goes by weight. When the minimums don't fit, every segment shrinks in
 * proportion (never under 5 minutes) and `tooShort` is set.
 * Returns durations in segment order; they always add up to `length`.
 */
export function allocate(segments, length) {
  const minSum = segments.reduce((s, x) => s + x.min, 0);
  let durations;
  let tooShort = false;
  if (length >= minSum) {
    const extra = length - minSum;
    const weightSum = segments.reduce((s, x) => s + x.weight, 0);
    durations = segments.map((x) => x.min + (weightSum ? down((extra * x.weight) / weightSum) : 0));
    let rest = length - durations.reduce((a, b) => a + b, 0);
    if (rest) {
      // The leftover 5-minute steps go to the most flexible segment.
      let target = segments.length - 1;
      let best = -1;
      segments.forEach((x, i) => {
        if (x.weight > best) {
          best = x.weight;
          target = i;
        }
      });
      durations[target] += rest;
    }
    // A filler segment (min 0) that got only a sliver is dropped; its
    // minutes go to the most flexible segment that has a real length.
    segments.forEach((x, i) => {
      if (x.min > 0 || durations[i] === 0 || durations[i] >= 10) return;
      let target = -1;
      segments.forEach((y, j) => {
        if (j === i || (y.min === 0 && durations[j] < 10)) return;
        if (target === -1 || y.weight > segments[target].weight) target = j;
      });
      if (target === -1) return;
      durations[target] += durations[i];
      durations[i] = 0;
    });
  } else {
    tooShort = true;
    const scale = length / minSum;
    durations = segments.map((x) => (x.min ? Math.max(STEP, down(x.min * scale)) : 0));
    let diff = length - durations.reduce((a, b) => a + b, 0);
    // Trim or pad the longest segments until the total matches.
    while (diff !== 0) {
      let i = durations.indexOf(Math.max(...durations));
      if (diff > 0) {
        durations[i] += Math.min(diff, STEP);
        diff -= Math.min(diff, STEP);
      } else {
        if (durations[i] <= STEP) break;
        durations[i] -= STEP;
        diff += STEP;
      }
    }
  }
  return { durations, tooShort, needed: minSum };
}

/**
 * Build the timeline.
 * @param {{ type?: string, start?: string|number, length?: number|string, items?: Record<string, boolean> }} input
 */
export function buildTimeline(input = {}) {
  const t = partyType(input.type);
  const start = typeof input.start === "number" ? input.start : parseTime(input.start);
  const length = normalizeLength(input.length, t.length);
  const items = Object.fromEntries(ITEMS.map((k) => [k, Boolean(input.items?.[k])]));
  const segments = activeSegments(t.id, items);
  const { durations, tooShort, needed } = allocate(segments, length);

  const rows = [
    {
      key: "setup",
      phase: "before",
      start: start - t.setup,
      end: start - BUFFER,
      title: "Setup",
      note: t.setupNote,
    },
    {
      key: "buffer",
      phase: "before",
      start: start - BUFFER,
      end: start,
      title: "Ready: a 15-minute buffer",
      note: "Get changed and pour yourself a drink. Early guests arrive in this window, and the small disasters happen here too.",
    },
  ];
  let clock = start;
  segments.forEach((s, i) => {
    const d = durations[i];
    if (d <= 0) return;
    rows.push({ key: s.key, phase: "party", start: clock, end: clock + d, title: s.title, note: s.note });
    clock += d;
  });
  rows.push({
    key: "cleanup",
    phase: "after",
    start: clock,
    end: clock + t.cleanup,
    title: "Cleanup",
    note: t.cleanupNote,
  });

  return { type: t.id, label: t.label, start, end: start + length, length, items, rows, tooShort, needed };
}

/** Plain-text version for copying into a note or a message. */
export function timelineText(timeline, h24 = false) {
  const lines = [`${timeline.label}, ${formatTime(timeline.start, h24)} to ${formatTime(timeline.end, h24)}`, ""];
  for (const r of timeline.rows) {
    lines.push(`${formatTime(r.start, h24)}–${formatTime(r.end, h24)}  ${r.title}`);
  }
  return lines.join("\n");
}
