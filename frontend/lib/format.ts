const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Format a number as Indian Rupees with Indian digit grouping, e.g. ₹12,50,000 */
export function formatINR(value: number, withDecimals = false): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: withDecimals ? 2 : 0,
    minimumFractionDigits: 0,
  }).format(value);
}

/** Compact Indian rupee label for chart axes, e.g. ₹3.2k, ₹1.2L, ₹1.1Cr */
export function formatINRShort(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(1)}Cr`;
  if (abs >= 1_00_000) return `₹${(value / 1_00_000).toFixed(1)}L`;
  if (abs >= 1_000) return `₹${(value / 1_000).toFixed(1)}k`;
  return `₹${Math.round(value)}`;
}

export function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function todayISO(): string {
  return toISO(new Date());
}

export function addDays(iso: string, days: number): string {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

export function startOfMonthISO(iso: string = todayISO()): string {
  const date = parseISO(iso);
  return toISO(new Date(date.getFullYear(), date.getMonth(), 1));
}

export function endOfMonthISO(iso: string = todayISO()): string {
  const date = parseISO(iso);
  return toISO(new Date(date.getFullYear(), date.getMonth() + 1, 0));
}

export function daysInMonth(iso: string): number {
  const date = parseISO(iso);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function diffDays(fromISO: string, toISOValue: string): number {
  const a = parseISO(fromISO).getTime();
  const b = parseISO(toISOValue).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** "14 Jan" */
export function formatDate(iso: string): string {
  const date = parseISO(iso);
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS_SHORT[date.getMonth()]}`;
}

/** "Mon, 14 Jan" */
export function formatDateLong(iso: string): string {
  const date = parseISO(iso);
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${formatDate(iso)}`;
}

/** "January 2027" */
export function formatMonthYear(iso: string): string {
  const date = parseISO(iso);
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

/** "Jan" */
export function formatMonthShort(iso: string): string {
  return MONTHS_SHORT[parseISO(iso).getMonth()];
}

export function weekdayShort(iso: string): string {
  return WEEKDAYS_SHORT[parseISO(iso).getDay()];
}

export function isWeekend(iso: string): boolean {
  const day = parseISO(iso).getDay();
  return day === 0 || day === 6;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export function percentChange(from: number, to: number): number {
  if (from === 0) return 0;
  return ((to - from) / from) * 100;
}

export function formatPercent(value: number, withSign = false): string {
  const rounded = Math.round(value * 10) / 10;
  const sign = withSign && rounded > 0 ? "+" : "";
  return `${sign}${rounded}%`;
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
