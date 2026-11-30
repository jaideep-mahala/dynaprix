import {
  clamp,
  parseISO,
  roundTo,
} from "@/lib/format";
import type {
  CalendarDay,
  DayStatus,
  DemandLevel,
  RoomTypeId,
} from "@/lib/types";
import { getRoomType } from "@/lib/mock/property";
import {
  DATA_DAYS,
  DATA_START,
  TODAY,
  buildDateRange,
  getEvent,
  hashString,
  mulberry32,
} from "@/lib/mock/util";

const MONTH_SEASONAL: Record<number, number> = {
  0: 1.05, // Jan
  1: 1.0, // Feb
  2: 0.99, // Mar
  3: 0.97, // Apr
  4: 0.98, // May
  5: 1.0, // Jun
  6: 1.02, // Jul
  7: 1.03, // Aug
  8: 1.04, // Sep
  9: 1.06, // Oct
  10: 1.03, // Nov
  11: 1.08, // Dec
};

const WEEKEND_BOOST: Record<number, number> = {
  0: 9, // Sun
  1: 0, // Mon
  2: 0, // Tue
  3: 0, // Wed
  4: 2, // Thu
  5: 6, // Fri
  6: 16, // Sat
};

const BASE_OCCUPANCY: Record<number, number> = {
  0: 72,
  1: 58,
  2: 60,
  3: 61,
  4: 65,
  5: 74,
  6: 83,
};

function buildCalendar(roomTypeId: RoomTypeId): CalendarDay[] {
  const roomType = getRoomType(roomTypeId);
  const rng = mulberry32(hashString(`calendar-${roomTypeId}`));
  const dates = buildDateRange(DATA_START, DATA_DAYS);
  let previousSuggested = roomType.baseRate;

  return dates.map((iso) => {
    const date = parseISO(iso);
    const dayOfWeek = date.getDay();
    const event = getEvent(iso);
    const seasonal = MONTH_SEASONAL[date.getMonth()] ?? 1;
    const weekendBoost = WEEKEND_BOOST[dayOfWeek] ?? 0;

    const noise = rng() * 8 - 4;
    let occupancy =
      BASE_OCCUPANCY[dayOfWeek] +
      weekendBoost * 0.6 +
      (event?.demandBoost ?? 0) +
      noise;
    occupancy = Math.round(clamp(occupancy, 16, 98));

    const demandLevel: DemandLevel =
      occupancy >= 82 ? "high" : occupancy >= 68 ? "medium" : "low";

    const band = Math.round(6 + (100 - occupancy) * 0.05 + rng() * 2);
    const occupancyLow = Math.round(clamp(occupancy - band, 5, 99));
    const occupancyHigh = Math.round(clamp(occupancy + band, 6, 100));

    const occupancyFactor = 0.78 + (occupancy / 100) * 0.58;
    const weekendPrice = 1 + weekendBoost / 100;
    let suggested =
      roomType.baseRate * seasonal * occupancyFactor * weekendPrice;
    if (event) {
      suggested *= 1 + (event.priceMultiplier - 1) * 0.55;
    }
    suggested *= 1 + (rng() * 0.04 - 0.02);

    suggested = clamp(suggested, roomType.floor, roomType.ceiling);
    suggested = clamp(
      suggested,
      previousSuggested * 0.85,
      previousSuggested * 1.15,
    );
    suggested = clamp(
      roundTo(suggested, 50),
      roomType.floor,
      roomType.ceiling,
    );
    previousSuggested = suggested;

    const currentRaw =
      roomType.baseRate * seasonal * (1.02 + rng() * 0.16);
    const currentPrice = clamp(
      roundTo(currentRaw, 50),
      roomType.floor,
      roomType.ceiling,
    );

    const reasons: string[] = [];
    if (event) reasons.push(event.name);
    reasons.push(`Forecast ${occupancy}% full`);
    if (occupancy >= 76) {
      reasons.push(`Competitors ${6 + Math.round(rng() * 10)}% higher`);
    } else if (occupancy <= 58) {
      reasons.push("Last-minute vacant, small discount");
    }
    if (event && (dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6)) {
      reasons.push("Long weekend");
    }
    if (dayOfWeek === 6 && occupancy >= 80 && !event) {
      reasons.push("Weekend demand");
    }
    const uniqueReasons = Array.from(new Set(reasons));
    if (uniqueReasons.length < 2) {
      uniqueReasons.push("Steady weekday demand");
    }
    const reasonCodes = uniqueReasons.slice(0, 3);

    const isPast = iso < TODAY;
    let status: DayStatus = "pending";
    let finalPrice: number | undefined;

    if (isPast) {
      const roll = rng();
      if (roll < 0.1) {
        status = "rejected";
        finalPrice = currentPrice;
      } else if (roll < 0.28) {
        status = "edited";
        finalPrice = roundTo(
          clamp(
            suggested * (0.95 + rng() * 0.1),
            roomType.floor,
            roomType.ceiling,
          ),
          50,
        );
      } else {
        status = "accepted";
        finalPrice = suggested;
      }
    }

    return {
      date: iso,
      roomTypeId,
      currentPrice,
      suggestedPrice: suggested,
      forecastOccupancy: occupancy,
      occupancyLow,
      occupancyHigh,
      demandLevel,
      reasonCodes,
      status,
      finalPrice,
      isEvent: Boolean(event),
      eventName: event?.name,
      isPast,
    };
  });
}

export const calendarByRoom: Record<RoomTypeId, CalendarDay[]> = {
  deluxe: buildCalendar("deluxe"),
  heritage: buildCalendar("heritage"),
  family: buildCalendar("family"),
};

export function getCalendarDays(roomTypeId: RoomTypeId): CalendarDay[] {
  return calendarByRoom[roomTypeId];
}
