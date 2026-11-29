import { startOfMonthISO, todayISO } from "@/lib/format";

/** Deterministic PRNG so server and client render identical mock data. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** The mock calendar starts at the beginning of the current month. */
export const DATA_START = startOfMonthISO(todayISO());
/** Enough days to cover the current month plus the next ~3 months. */
export const DATA_DAYS = 125;

export const TODAY = todayISO();

export interface EventInfo {
  name: string;
  priceMultiplier: number;
  demandBoost: number;
}

const EVENTS: Record<string, EventInfo> = {
  "12-25": { name: "Christmas", priceMultiplier: 1.24, demandBoost: 16 },
  "12-31": { name: "New Year's Eve", priceMultiplier: 1.38, demandBoost: 22 },
  "01-01": { name: "New Year's Day", priceMultiplier: 1.26, demandBoost: 16 },
  "01-14": { name: "Makar Sankranti", priceMultiplier: 1.18, demandBoost: 12 },
  "01-23": { name: "Jaipur Literature Festival", priceMultiplier: 1.26, demandBoost: 15 },
  "01-24": { name: "Jaipur Literature Festival", priceMultiplier: 1.28, demandBoost: 17 },
  "01-25": { name: "Jaipur Literature Festival", priceMultiplier: 1.26, demandBoost: 15 },
  "01-26": { name: "Republic Day", priceMultiplier: 1.2, demandBoost: 13 },
};

export function getEvent(iso: string): EventInfo | null {
  const key = iso.slice(5);
  return EVENTS[key] ?? null;
}

export function buildDateRange(start: string, count: number): string[] {
  const [year, month, day] = start.split("-").map(Number);
  const dates: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const date = new Date(year, month - 1, day + i);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    dates.push(`${y}-${m}-${d}`);
  }
  return dates;
}
