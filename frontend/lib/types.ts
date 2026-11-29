export type RoomTypeId = "deluxe" | "heritage" | "family";

export interface RoomType {
  id: RoomTypeId;
  name: string;
  shortName: string;
  rooms: number;
  baseRate: number;
  floor: number;
  ceiling: number;
  maxGuests: number;
}

export interface Property {
  name: string;
  city: string;
  state: string;
  starLevel: number;
  address: string;
  totalRooms: number;
  roomTypes: RoomType[];
  plan: {
    name: string;
    trialDaysLeft: number;
  };
}

export type DemandLevel = "low" | "medium" | "high";
export type DayStatus = "pending" | "accepted" | "edited" | "rejected";

export interface CalendarDay {
  date: string;
  roomTypeId: RoomTypeId;
  currentPrice: number;
  suggestedPrice: number;
  forecastOccupancy: number;
  occupancyLow: number;
  occupancyHigh: number;
  demandLevel: DemandLevel;
  reasonCodes: string[];
  status: DayStatus;
  finalPrice?: number;
  isEvent: boolean;
  eventName?: string;
  isPast: boolean;
}

export interface CompetitorRate {
  date: string;
  rate: number;
}

export interface Competitor {
  id: string;
  name: string;
  stars: number;
  distanceKm: number;
  rates: CompetitorRate[];
  lastUpdated: string;
  link?: string;
}

export interface ForecastPoint {
  date: string;
  expected: number;
  low: number;
  high: number;
  isEvent: boolean;
  eventName?: string;
}

export type ForecastByRoom = Record<RoomTypeId, ForecastPoint[]>;

export interface MonthlyPerformance {
  month: string;
  monthKey: string;
  revenue: number;
  occupancy: number;
  adr: number;
  revpar: number;
  lastYearRevenue: number;
  lastYearOccupancy: number;
  lastYearAdr: number;
  lastYearRevpar: number;
}

export interface PerformanceSummary {
  revenue: number;
  revenuePrev: number;
  occupancy: number;
  occupancyPrev: number;
  adr: number;
  adrPrev: number;
  revpar: number;
  revparPrev: number;
  acceptanceRate: number;
  hoursSavedPerWeek: number;
  revenueUplift: number;
  forecastWape: number;
  baselineWape: number;
}
