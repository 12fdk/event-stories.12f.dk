/**
 * RSVP turnout forecast (/tools/rsvp-turnout-calculator/).
 *
 * Pure functions, shared by the server-rendered default and the client
 * script. All rates are fractions (0.85 = 85%). Every default is a planning
 * rule of thumb; the page names the source of each range.
 *
 * Two questions:
 * - before invites: how many of N invited people come (and the reverse,
 *   how many to invite to fit a room);
 * - while replies come in: expected heads from the Yes / Maybe / No reply /
 *   No counts, each with its own show-up rate.
 */

/** @typedef {{ low: number, likely: number, high: number }} Range */

export const BUCKETS = ["yes", "maybe", "noReply", "no"];

export const BUCKET_LABELS = {
  yes: "Yes",
  maybe: "Maybe",
  noReply: "No reply",
  no: "No",
};

/**
 * `invite`: share of invited people who come, before any replies.
 * `show`: share of each reply bucket that turns up on the day.
 */
export const EVENT_TYPES = [
  {
    id: "wedding-local",
    label: "Wedding, mostly local guests",
    invite: { low: 0.8, likely: 0.85, high: 0.9 },
    show: {
      yes: { low: 0.9, likely: 0.95, high: 0.98 },
      maybe: { low: 0.3, likely: 0.5, high: 0.6 },
      noReply: { low: 0.1, likely: 0.25, high: 0.4 },
      no: { low: 0, likely: 0, high: 0 },
    },
  },
  {
    id: "wedding-destination",
    label: "Destination wedding",
    invite: { low: 0.6, likely: 0.68, high: 0.75 },
    show: {
      yes: { low: 0.9, likely: 0.95, high: 0.98 },
      maybe: { low: 0.2, likely: 0.35, high: 0.5 },
      noReply: { low: 0.05, likely: 0.15, high: 0.25 },
      no: { low: 0, likely: 0, high: 0 },
    },
  },
  {
    id: "party",
    label: "Birthday or house party",
    invite: { low: 0.5, likely: 0.6, high: 0.75 },
    show: {
      yes: { low: 0.7, likely: 0.8, high: 0.85 },
      maybe: { low: 0.25, likely: 0.33, high: 0.4 },
      noReply: { low: 0.05, likely: 0.1, high: 0.15 },
      no: { low: 0, likely: 0, high: 0 },
    },
  },
  {
    id: "kids-party",
    label: "Kids' birthday party",
    invite: { low: 0.6, likely: 0.67, high: 0.75 },
    show: {
      yes: { low: 0.8, likely: 0.85, high: 0.95 },
      maybe: { low: 0.3, likely: 0.4, high: 0.5 },
      noReply: { low: 0.1, likely: 0.2, high: 0.35 },
      no: { low: 0, likely: 0, high: 0 },
    },
  },
  {
    id: "baby-shower",
    label: "Baby shower",
    invite: { low: 0.7, likely: 0.75, high: 0.8 },
    show: {
      yes: { low: 0.85, likely: 0.9, high: 0.95 },
      maybe: { low: 0.3, likely: 0.4, high: 0.5 },
      noReply: { low: 0.1, likely: 0.2, high: 0.3 },
      no: { low: 0, likely: 0, high: 0 },
    },
  },
  {
    id: "work-community",
    label: "Free work or community event",
    invite: { low: 0.53, likely: 0.63, high: 0.72 },
    show: {
      yes: { low: 0.53, likely: 0.63, high: 0.72 },
      maybe: { low: 0.15, likely: 0.25, high: 0.35 },
      noReply: { low: 0.02, likely: 0.05, high: 0.1 },
      no: { low: 0, likely: 0, high: 0 },
    },
  },
];

export const DEFAULT_TYPE = "wedding-local";

export function eventType(id) {
  return EVENT_TYPES.find((t) => t.id === id) ?? EVENT_TYPES.find((t) => t.id === DEFAULT_TYPE);
}

/** Non-negative whole number from any input ("", "12", -3, NaN → 0). */
export function toCount(value) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Clamp a fraction to 0..1. */
export function clampRate(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

/** Mode A: how many of `invited` people come. */
export function forecastFromInvites(typeId, invited) {
  const t = eventType(typeId);
  const n = toCount(invited);
  return {
    invited: n,
    rates: { ...t.invite },
    low: Math.floor(n * t.invite.low + 1e-9),
    likely: Math.round(n * t.invite.likely),
    high: Math.max(0, Math.ceil(n * t.invite.high - 1e-9)),
  };
}

/**
 * Mode A reverse: the room holds `capacity` people.
 * - safe: even a high turnout fits the room;
 * - typical: a likely turnout fills it (a high turnout may not fit).
 */
export function invitesForCapacity(typeId, capacity) {
  const t = eventType(typeId);
  const c = toCount(capacity);
  return {
    capacity: c,
    safe: Math.floor(c / t.invite.high + 1e-9),
    typical: Math.floor(c / t.invite.likely + 1e-9),
  };
}

/**
 * Move a range so its likely value is `likely`, keeping the spread, clamped
 * to 0..1 and ordered low <= likely <= high.
 * @param {Range} range
 * @param {number} likely
 * @returns {Range}
 */
export function shiftRange(range, likely) {
  const l = clampRate(likely);
  const delta = l - range.likely;
  return {
    low: Math.min(l, clampRate(range.low + delta)),
    likely: l,
    high: Math.max(l, clampRate(range.high + delta)),
  };
}

/** Default show-up ranges for a type, as a fresh object. */
export function defaultShowRates(typeId) {
  const t = eventType(typeId);
  return Object.fromEntries(BUCKETS.map((b) => [b, { ...t.show[b] }]));
}

/**
 * Mode B: forecast the headcount from the replies so far.
 * @param {{yes?: number, maybe?: number, noReply?: number, no?: number}} counts people, not envelopes
 * @param {Record<string, Range>} rates show-up rate per bucket
 */
export function forecastFromReplies(counts, rates) {
  const lines = BUCKETS.map((bucket) => {
    const count = toCount(counts?.[bucket]);
    const r = rates?.[bucket] ?? { low: 0, likely: 0, high: 0 };
    return {
      bucket,
      label: BUCKET_LABELS[bucket],
      count,
      rate: clampRate(r.likely),
      low: count * clampRate(r.low),
      likely: count * clampRate(r.likely),
      high: count * clampRate(r.high),
    };
  });
  const sum = (key) => lines.reduce((s, l) => s + l[key], 0);
  const invited = lines.reduce((s, l) => s + l.count, 0);
  return {
    lines,
    invited,
    replied: invited - lines.find((l) => l.bucket === "noReply").count,
    low: Math.floor(sum("low") + 1e-9),
    likely: Math.round(sum("likely")),
    high: Math.max(0, Math.ceil(sum("high") - 1e-9)),
  };
}

/** "85%" from 0.85; drops float noise. */
export function pct(rate) {
  return `${Math.round(clampRate(rate) * 100)}%`;
}

/** One decimal for the per-line math, without a trailing ".0". */
export function oneDecimal(n) {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}
