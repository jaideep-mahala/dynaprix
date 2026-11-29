"use client";

import { useMemo, useState } from "react";
import { Cpu, Flame } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChartSkeleton } from "@/components/ui/Skeleton";
import { ForecastChart } from "@/components/charts/ForecastChart";
import { useFakeLoading } from "@/lib/use-fake-loading";
import { forecastByRoom } from "@/lib/mock/forecast";
import { calendarByRoom } from "@/lib/mock/calendar";
import { property } from "@/lib/mock/property";
import type { RoomTypeId } from "@/lib/types";
import { formatDateLong, formatINR } from "@/lib/format";

type RangeKey = "30" | "60" | "90";

const roomTabs = property.roomTypes.map((room) => ({
  id: room.id,
  label: room.shortName,
}));

const rangeTabs = [
  { id: "30" as const, label: "30 days" },
  { id: "60" as const, label: "60 days" },
  { id: "90" as const, label: "90 days" },
];

export function ForecastView() {
  const [roomTypeId, setRoomTypeId] = useState<RoomTypeId>("deluxe");
  const [range, setRange] = useState<RangeKey>("90");
  const loading = useFakeLoading();

  const visiblePoints = useMemo(
    () => forecastByRoom[roomTypeId].slice(0, Number(range)),
    [roomTypeId, range],
  );

  const suggestedByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const day of calendarByRoom[roomTypeId]) {
      map.set(day.date, day.suggestedPrice);
    }
    return map;
  }, [roomTypeId]);

  const peaks = useMemo(
    () =>
      [...forecastByRoom[roomTypeId]]
        .sort((a, b) => b.expected - a.expected)
        .slice(0, 5)
        .map((point) => ({
          ...point,
          suggestedPrice: suggestedByDate.get(point.date) ?? 0,
        })),
    [roomTypeId, suggestedByDate],
  );

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Demand Forecast
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Expected occupancy for the next 90 days.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <Tabs
            tabs={roomTabs}
            value={roomTypeId}
            onChange={setRoomTypeId}
            ariaLabel="Room type"
          />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500">
            <Cpu className="h-3.5 w-3.5" />
            Model: LightGBM v3 · retrained weekly · last trained Monday
          </span>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div>
            <CardTitle>Expected occupancy</CardTitle>
            <CardDescription>
              The shaded band is the low-to-high prediction interval.
            </CardDescription>
          </div>
          <Tabs
            tabs={rangeTabs}
            value={range}
            onChange={setRange}
            ariaLabel="Forecast range"
          />
        </CardHeader>
        <CardContent>
          {loading ? (
            <ChartSkeleton height="h-[340px]" />
          ) : (
            <ForecastChart points={visiblePoints} />
          )}
        </CardContent>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>How to read this</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-slate-600">
              The solid line is the most likely occupancy for each night. The
              shaded band is the honest uncertainty range — actual demand could
              land anywhere inside it. Wider bands mean less certainty, usually
              further into the future.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-5 rounded bg-indigo-600" />
                Expected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-5 rounded bg-indigo-200" />
                Low–high band
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-0.5 border-l border-dashed border-violet-400" />
                Event
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Upcoming peaks</CardTitle>
              <CardDescription>Top 5 high-demand nights</CardDescription>
            </div>
            <Badge variant="rose">
              <Flame className="h-3 w-3" />
              High
            </Badge>
          </CardHeader>
          <CardContent>
            {peaks.length === 0 ? (
              <EmptyState
                icon={Flame}
                title="No peaks forecast"
                description="Demand looks steady across the next 90 days."
              />
            ) : (
              <div className="space-y-2">
                {peaks.map((peak) => (
                  <div
                    key={peak.date}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {formatDateLong(peak.date)}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {peak.eventName ?? "Weekend demand"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="tnum text-sm font-semibold text-slate-900">
                        {peak.expected}%
                      </p>
                      <p className="tnum text-xs text-slate-500">
                        {formatINR(peak.suggestedPrice)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
