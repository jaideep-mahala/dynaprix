import { addDays, clamp, parseISO, roundTo, todayISO } from "@/lib/format";
import type { Competitor, CompetitorRate } from "@/lib/types";
import { buildDateRange, hashString, mulberry32 } from "@/lib/mock/util";

interface CompetitorSeed {
  id: string;
  name: string;
  stars: number;
  distanceKm: number;
  baseRate: number;
  lastUpdatedDaysAgo: number;
}

const SEEDS: CompetitorSeed[] = [
  {
    id: "rajmahal",
    name: "Rajmahal Palace",
    stars: 5,
    distanceKm: 1.2,
    baseRate: 4600,
    lastUpdatedDaysAgo: 1,
  },
  {
    id: "pearl-vista",
    name: "Hotel Pearl Vista",
    stars: 4,
    distanceKm: 0.8,
    baseRate: 3800,
    lastUpdatedDaysAgo: 2,
  },
  {
    id: "samode",
    name: "Samode Haveli",
    stars: 4,
    distanceKm: 2.4,
    baseRate: 4100,
    lastUpdatedDaysAgo: 1,
  },
  {
    id: "fern",
    name: "The Fern Residency",
    stars: 3,
    distanceKm: 1.9,
    baseRate: 3300,
    lastUpdatedDaysAgo: 3,
  },
];

const TODAY = todayISO();
const RATE_DAYS = 30;
const RATE_START = TODAY;

const MONTH_SEASONAL: Record<number, number> = {
  0: 1.05,
  1: 1.0,
  2: 0.99,
  3: 0.97,
  4: 0.98,
  5: 1.0,
  6: 1.02,
  7: 1.03,
  8: 1.04,
  9: 1.06,
  10: 1.03,
  11: 1.08,
};

function buildRates(seed: CompetitorSeed): CompetitorRate[] {
  const rng = mulberry32(hashString(`competitor-${seed.id}`));
  return buildDateRange(RATE_START, RATE_DAYS).map((iso) => {
    const day = parseISO(iso).getDay();
    const weekend = day === 6 ? 1.16 : day === 5 ? 1.06 : day === 0 ? 1.08 : 1;
    const seasonal = MONTH_SEASONAL[parseISO(iso).getMonth()] ?? 1;
    const noise = 1 + (rng() * 0.1 - 0.05);
    const rate = roundTo(
      clamp(seed.baseRate * weekend * seasonal * noise, 1800, 12000),
      50,
    );
    return { date: iso, rate };
  });
}

export const competitors: Competitor[] = SEEDS.map((seed) => ({
  id: seed.id,
  name: seed.name,
  stars: seed.stars,
  distanceKm: seed.distanceKm,
  rates: buildRates(seed),
  lastUpdated: addDays(TODAY, -seed.lastUpdatedDaysAgo),
}));

export function competitorRateOn(
  competitor: Competitor,
  iso: string,
): number | undefined {
  return competitor.rates.find((rate) => rate.date === iso)?.rate;
}

export function competitorAverage(
  competitor: Competitor,
  startISO: string,
  days: number,
): number {
  const rates = competitor.rates.filter(
    (rate) => rate.date >= startISO && rate.date < addDays(startISO, days),
  );
  if (rates.length === 0) return 0;
  return rates.reduce((sum, rate) => sum + rate.rate, 0) / rates.length;
}

export function compSetAverage(
  startISO: string,
  days: number,
): number {
  const totals = competitors.map((competitor) =>
    competitorAverage(competitor, startISO, days),
  );
  return totals.reduce((sum, value) => sum + value, 0) / totals.length;
}
