export type Item = "cake" | "speeches" | "games" | "gifts";
export type Items = Partial<Record<Item, boolean>>;
export interface Segment {
  key: string;
  title: string;
  note: string;
  min: number;
  weight: number;
  item?: Item;
  unless?: Item;
}
export interface PartyType {
  id: string;
  label: string;
  length: number;
  setup: number;
  cleanup: number;
  items: Record<Item, boolean>;
  setupNote: string;
  cleanupNote: string;
  segments: Segment[];
}
export interface Row {
  key: string;
  phase: "before" | "party" | "after";
  start: number;
  end: number;
  title: string;
  note: string;
}
export interface Timeline {
  type: string;
  label: string;
  start: number;
  end: number;
  length: number;
  items: Record<Item, boolean>;
  rows: Row[];
  tooShort: boolean;
  needed: number;
}
export const ITEMS: Item[];
export const ITEM_LABELS: Record<Item, string>;
export const STEP: number;
export const MIN_LENGTH: number;
export const MAX_LENGTH: number;
export const LENGTH_OPTIONS: number[];
export const BUFFER: number;
export const PARTY_TYPES: PartyType[];
export const DEFAULT_TYPE: string;
export const DEFAULT_START: number;
export function partyType(id: string | undefined): PartyType;
export function defaultItems(typeId: string): Record<Item, boolean>;
export function parseTime(value: unknown, fallback?: number): number;
export function formatTime(minutes: number, h24?: boolean): string;
export function formatDuration(minutes: number): string;
export function normalizeLength(value: unknown, fallback?: number): number;
export function activeSegments(typeId: string, items?: Items): Segment[];
export function allocate(
  segments: Pick<Segment, "min" | "weight">[],
  length: number,
): { durations: number[]; tooShort: boolean; needed: number };
export function buildTimeline(input?: {
  type?: string;
  start?: string | number;
  length?: number | string;
  items?: Items;
}): Timeline;
export function timelineText(timeline: Timeline, h24?: boolean): string;
