import type { ForecastByRoom, ForecastPoint, RoomTypeId } from "@/lib/types";
import { calendarByRoom } from "@/lib/mock/calendar";
import { TODAY } from "@/lib/mock/util";

function buildForecast(roomTypeId: RoomTypeId): ForecastPoint[] {
  return calendarByRoom[roomTypeId]
    .filter((day) => day.date >= TODAY)
    .slice(0, 90)
    .map((day) => ({
      date: day.date,
      expected: day.forecastOccupancy,
      low: day.occupancyLow,
      high: day.occupancyHigh,
      isEvent: day.isEvent,
      eventName: day.eventName,
    }));
}

export const forecastByRoom: ForecastByRoom = {
  deluxe: buildForecast("deluxe"),
  heritage: buildForecast("heritage"),
  family: buildForecast("family"),
};

export function getForecast(roomTypeId: RoomTypeId): ForecastPoint[] {
  return forecastByRoom[roomTypeId];
}
