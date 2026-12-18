export interface Range {
  low: number;
  likely: number;
  high: number;
}
export type Bucket = "yes" | "maybe" | "noReply" | "no";
export interface EventType {
  id: string;
  label: string;
  invite: Range;
  show: Record<Bucket, Range>;
}
export const BUCKETS: Bucket[];
export const BUCKET_LABELS: Record<Bucket, string>;
export const EVENT_TYPES: EventType[];
export const DEFAULT_TYPE: string;
export function eventType(id: string): EventType;
export function toCount(value: unknown): number;
export function clampRate(value: unknown): number;
export function forecastFromInvites(
  typeId: string,
  invited: unknown,
): { invited: number; rates: Range; low: number; likely: number; high: number };
export function invitesForCapacity(
  typeId: string,
  capacity: unknown,
): { capacity: number; safe: number; typical: number };
export function shiftRange(range: Range, likely: number): Range;
export function defaultShowRates(typeId: string): Record<Bucket, Range>;
export function setShowRate(
  rates: Record<Bucket, Range>,
  typeId: string,
  bucket: Bucket,
  percent: string | number,
): Record<Bucket, Range>;
export function deadlinePassed(rates: Record<Bucket, Range>): Record<Bucket, Range>;
export function bandPosition(
  low: number,
  likely: number,
  high: number,
  max: number,
): { left: string; width: string; mark: string };
export interface ReplyLine {
  bucket: Bucket;
  label: string;
  count: number;
  rate: number;
  low: number;
  likely: number;
  high: number;
}
export function forecastFromReplies(
  counts: Partial<Record<Bucket, unknown>>,
  rates: Partial<Record<Bucket, Range>> | undefined,
): { lines: ReplyLine[]; invited: number; replied: number; low: number; likely: number; high: number };
export function pct(rate: number): string;
export function oneDecimal(n: number): string;
