export type FoodStyle = "appetizers" | "heavy" | "buffet" | "seated";
export type FoodTime = "meal" | "between";

export interface FoodInput {
  adults: number;
  kids: number;
  style: FoodStyle;
  hours: number;
  time: FoodTime;
  alcohol: boolean;
  starters: boolean;
}

export interface FoodItem {
  id: string;
  label: string;
  qty: number;
  unit: string;
  extra: number;
  note?: string;
}

export interface FoodGroup {
  id: string;
  title: string;
  items: FoodItem[];
}

export interface FoodResult {
  input: FoodInput;
  guests: number;
  adultEq: number;
  mode: "grazing" | "afternoon" | "meal";
  effectiveStyle: FoodStyle;
  notes: string[];
  groups: FoodGroup[];
}

export const RULES: Record<string, number>;
export const STYLES: Record<FoodStyle, string>;
export const TIMES: Record<FoodTime, string>;
export const DEFAULT_FOOD_INPUT: FoodInput;
export function roundUp(value: number, step?: number): number;
export function normalizeFoodInput(raw?: Partial<Record<keyof FoodInput, unknown>>): FoodInput;
export function cakeFor(servings: number): string;
export function calculateFood(raw?: Partial<Record<keyof FoodInput, unknown>>): FoodResult;
export function fmt(n: number): string;
export function shoppingList(result: FoodResult): { aisle: string; items: string[] }[];

export type DishType = "protein" | "pasta" | "lasagna" | "wings" | "starch" | "veg" | "salad";
export type DishRole = "main" | "side";
export type Service = "buffet" | "plated";

export interface DishInput {
  type: DishType;
  role: DishRole;
  custom: number;
}

export interface TrayInput {
  guests: number;
  kids: number;
  service: Service;
  dishes: DishInput[];
}

export interface TrayRow extends Omit<DishInput, "custom"> {
  label: string;
  serves: number;
  custom: boolean;
  servings: number;
  halfTrays: number;
  fullTrays: number;
  mix: string;
}

export interface TrayResult {
  input: TrayInput;
  eaters: number;
  mainCount: number;
  rows: TrayRow[];
  totalHalf: number;
}

export const PANS: Record<"full" | "half", { name: string; inches: string; shallowQt: number; deepQt: number }>;
export const DISHES: Record<DishType, { label: string; main: [number, number] | null; side: [number, number] | null }>;
export const SERVICE: Record<Service, string>;
export const DEFAULT_TRAY_INPUT: TrayInput;
export function normalizeTrayInput(raw?: unknown): TrayInput;
export function halfTrayServes(type: DishType, role: DishRole, service: Service): number;
export function traysLabel(halfTrays: number): string;
export function calculateTrays(raw?: unknown): TrayResult;
export function halfTrayRange(n: number, type: DishType, role: DishRole): [number, number];
