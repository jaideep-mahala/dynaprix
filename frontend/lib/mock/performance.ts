import {
  daysInMonth,
  formatMonthShort,
  toISO,
  todayISO,
} from "@/lib/format";
import type {
  MonthlyPerformance,
  PerformanceSummary,
} from "@/lib/types";
import { property } from "@/lib/mock/property";

const OCCUPANCY_BY_MONTH = [
  74, 76, 70, 66, 64, 62, 66, 70, 74, 78, 80, 84,
];
const ADR_BY_MONTH = [
  4400, 4500, 4200, 4000, 3900, 3850, 3950, 4050, 4200, 4500, 4700, 5100,
];
const UPLIFT_BY_INDEX = [0.08, 0.093, 0.105, 0.117, 0.129, 0.14];

function buildMonthly(): MonthlyPerformance[] {
  const today = todayISO();
  const now = new Date(today);
  const months: MonthlyPerformance[] = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const iso = toISO(date);
    const monthIndex = date.getMonth();
    const rooms = property.totalRooms;
    const days = daysInMonth(iso);

    const occupancy = OCCUPANCY_BY_MONTH[monthIndex];
    const adr = ADR_BY_MONTH[monthIndex];
    const revpar = Math.round((adr * occupancy) / 100);
    const revenue = Math.round(revpar * rooms * days);

    const uplift = UPLIFT_BY_INDEX[5 - offset] ?? 0.1;
    const lastYearRevpar = Math.round(revpar / (1 + uplift));
    const lastYearAdr = Math.round(adr * 0.955);
    const lastYearOccupancy = Math.round((lastYearRevpar / lastYearAdr) * 100);
    const lastYearRevenue = Math.round(lastYearRevpar * rooms * days);

    months.push({
      month: formatMonthShort(iso),
      monthKey: iso.slice(0, 7),
      revenue,
      occupancy,
      adr,
      revpar,
      lastYearRevenue,
      lastYearOccupancy,
      lastYearAdr,
      lastYearRevpar,
    });
  }

  return months;
}

export const monthlyPerformance: MonthlyPerformance[] = buildMonthly();

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export const performanceSummary: PerformanceSummary = (() => {
  const revenue = monthlyPerformance.reduce((sum, m) => sum + m.revenue, 0);
  const revenuePrev = monthlyPerformance.reduce(
    (sum, m) => sum + m.lastYearRevenue,
    0,
  );

  return {
    revenue,
    revenuePrev,
    occupancy: Math.round(average(monthlyPerformance.map((m) => m.occupancy))),
    occupancyPrev: Math.round(
      average(monthlyPerformance.map((m) => m.lastYearOccupancy)),
    ),
    adr: Math.round(average(monthlyPerformance.map((m) => m.adr))),
    adrPrev: Math.round(average(monthlyPerformance.map((m) => m.lastYearAdr))),
    revpar: Math.round(average(monthlyPerformance.map((m) => m.revpar))),
    revparPrev: Math.round(
      average(monthlyPerformance.map((m) => m.lastYearRevpar)),
    ),
    acceptanceRate: 78,
    hoursSavedPerWeek: 5,
    revenueUplift: revenue - revenuePrev,
    forecastWape: 11.8,
    baselineWape: 19.4,
  };
})();
