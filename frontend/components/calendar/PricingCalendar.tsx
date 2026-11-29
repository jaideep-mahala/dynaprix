"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gauge,
  IndianRupee,
  ThumbsUp,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { CalendarSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { DayCell } from "@/components/calendar/DayCell";
import { DayDetailModal } from "@/components/calendar/DayDetailModal";
import { useCalendarStore, decisionKey } from "@/lib/calendar-store";
import { getCalendarDays } from "@/lib/mock/calendar";
import { property, getRoomType } from "@/lib/mock/property";
import { performanceSummary } from "@/lib/mock/performance";
import type { CalendarDay, RoomTypeId } from "@/lib/types";
import {
  addDays,
  daysInMonth,
  formatINR,
  formatMonthYear,
  parseISO,
  startOfMonthISO,
  toISO,
  todayISO,
} from "@/lib/format";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const roomTabs = property.roomTypes.map((room) => ({
  id: room.id,
  label: room.shortName,
}));

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
      <span className={`h-2.5 w-2.5 rounded-full ${className}`} />
      {label}
    </span>
  );
}

export function PricingCalendar() {
  const [roomTypeId, setRoomTypeId] = useState<RoomTypeId>("deluxe");
  const [viewMonth, setViewMonth] = useState(() =>
    startOfMonthISO(todayISO()),
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingKey, setLoadingKey] = useState(0);

  const { toast } = useToast();
  const { decisions, setDecision, setDecisions } = useCalendarStore();

  const roomType = getRoomType(roomTypeId);
  const allDays = useMemo(() => getCalendarDays(roomTypeId), [roomTypeId]);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 380);
    return () => window.clearTimeout(timer);
  }, [loadingKey]);

  const beginLoad = () => {
    setLoading(true);
    setLoadingKey((key) => key + 1);
  };

  const mergeDay = useCallback(
    (base: CalendarDay): CalendarDay => {
      const decision = decisions[decisionKey(roomTypeId, base.date)];
      if (!decision) return base;
      return {
        ...base,
        status: decision.status,
        finalPrice: decision.finalPrice,
      };
    },
    [decisions, roomTypeId],
  );

  const mergedDays = useMemo(
    () => allDays.map(mergeDay),
    [allDays, mergeDay],
  );

  const mergedByDate = useMemo(() => {
    const map = new Map<string, CalendarDay>();
    for (const day of mergedDays) map.set(day.date, day);
    return map;
  }, [mergedDays]);

  const today = todayISO();

  const stats = useMemo(() => {
    const windowEnd = addDays(today, 30);
    let pending = 0;
    let potential = 0;
    let occupancySum = 0;
    let occupancyCount = 0;

    for (const day of mergedDays) {
      if (day.date < today || day.date >= windowEnd) continue;
      occupancySum += day.forecastOccupancy;
      occupancyCount += 1;
      if (day.status === "pending") {
        pending += 1;
        const delta = (day.suggestedPrice - day.currentPrice) * roomType.rooms;
        if (delta > 0) potential += delta;
      }
    }

    return {
      pending,
      potential,
      averageOccupancy:
        occupancyCount > 0 ? Math.round(occupancySum / occupancyCount) : 0,
    };
  }, [mergedDays, roomType.rooms, today]);

  const viewStart = startOfMonthISO(viewMonth);
  const firstDataDate = allDays[0]?.date ?? viewStart;
  const lastDataDate = allDays[allDays.length - 1]?.date ?? viewStart;
  const canPrev = viewStart > startOfMonthISO(firstDataDate);
  const nextMonthStart = addDays(viewStart, daysInMonth(viewStart));
  const canNext = nextMonthStart <= startOfMonthISO(lastDataDate);

  const cells = useMemo(() => {
    const list: (CalendarDay | null)[] = [];
    const leading = (parseISO(viewStart).getDay() + 6) % 7;
    for (let i = 0; i < leading; i += 1) list.push(null);
    const total = daysInMonth(viewStart);
    for (let i = 0; i < total; i += 1) {
      list.push(mergedByDate.get(addDays(viewStart, i)) ?? null);
    }
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [viewStart, mergedByDate]);

  const selectedDay = selectedDate
    ? mergedByDate.get(selectedDate) ?? null
    : null;

  const shiftMonth = (delta: number) => {
    const date = parseISO(viewStart);
    setViewMonth(toISO(new Date(date.getFullYear(), date.getMonth() + delta, 1)));
    beginLoad();
  };

  const acceptWeek = () => {
    const todayDate = todayISO();
    const weekDates = Array.from({ length: 7 }, (_, index) =>
      addDays(todayDate, index),
    );

    const pending = allDays.filter((day) => {
      if (!weekDates.includes(day.date)) return false;
      const effective =
        decisions[decisionKey(roomTypeId, day.date)]?.status ?? day.status;
      return effective === "pending";
    });

    if (pending.length === 0) {
      toast("No pending suggestions this week", "info");
      return;
    }

    setDecisions(
      pending.map((day) => ({
        roomTypeId,
        date: day.date,
        status: "accepted" as const,
        finalPrice: day.suggestedPrice,
      })),
    );
    toast(
      `Accepted ${pending.length} suggestion${pending.length > 1 ? "s" : ""} for this week`,
    );
  };

  const handleAccept = (day: CalendarDay) => {
    setDecision(roomTypeId, day.date, {
      status: "accepted",
      finalPrice: day.suggestedPrice,
    });
    setSelectedDate(null);
    toast("Price accepted");
  };

  const handleEdit = (day: CalendarDay, price: number) => {
    setDecision(roomTypeId, day.date, { status: "edited", finalPrice: price });
    setSelectedDate(null);
    toast("Price updated");
  };

  const handleReject = (day: CalendarDay) => {
    setDecision(roomTypeId, day.date, {
      status: "rejected",
      finalPrice: day.currentPrice,
    });
    setSelectedDate(null);
    toast("Suggestion rejected", "info");
  };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Pricing Calendar
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            A recommended price for every room, every night. You stay in
            control — nothing is pushed to your channels automatically.
          </p>
        </div>
        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            disabled={!canPrev}
            aria-label="Previous month"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[142px] px-2 text-center text-sm font-semibold text-slate-800">
            {formatMonthYear(viewStart)}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            disabled={!canNext}
            aria-label="Next month"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending suggestions"
          value={String(stats.pending)}
          hint={`${roomType.shortName} · next 30 days`}
          icon={Clock}
          iconClassName="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="Potential extra revenue"
          value={formatINR(stats.potential)}
          hint={`${roomType.shortName} · next 30 days`}
          icon={IndianRupee}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Avg forecast occupancy"
          value={`${stats.averageOccupancy}%`}
          hint={`${roomType.shortName} · next 30 days`}
          icon={Gauge}
          iconClassName="bg-sky-50 text-sky-600"
        />
        <StatCard
          label="Acceptance rate"
          value={`${performanceSummary.acceptanceRate}%`}
          hint="last 30 days"
          icon={ThumbsUp}
          iconClassName="bg-indigo-50 text-indigo-600"
        />
      </div>

      <Card className="mt-6 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            tabs={roomTabs}
            value={roomTypeId}
            onChange={(id) => {
              setRoomTypeId(id);
              beginLoad();
            }}
            ariaLabel="Room type"
          />
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3">
              <LegendDot className="bg-sky-500" label="Low" />
              <LegendDot className="bg-amber-500" label="Medium" />
              <LegendDot className="bg-rose-500" label="High" />
            </div>
            <Button variant="secondary" size="sm" onClick={acceptWeek}>
              <CheckCheck className="h-4 w-4" />
              Accept all pending for this week
            </Button>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          {loading ? (
            <CalendarSkeleton />
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {WEEKDAYS.map((weekday) => (
                    <div
                      key={weekday}
                      className="pb-1 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400"
                    >
                      {weekday}
                    </div>
                  ))}
                  {cells.map((day, index) =>
                    day ? (
                      <DayCell
                        key={day.date}
                        day={day}
                        onClick={() => setSelectedDate(day.date)}
                      />
                    ) : (
                      <div
                        key={`empty-${index}`}
                        className="min-h-[124px] rounded-xl border border-dashed border-slate-100 bg-slate-50/40"
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {selectedDay ? (
        <DayDetailModal
          key={selectedDay.date}
          open
          onClose={() => setSelectedDate(null)}
          day={selectedDay}
          roomType={roomType}
          onAccept={() => handleAccept(selectedDay)}
          onEdit={(price) => handleEdit(selectedDay, price)}
          onReject={() => handleReject(selectedDay)}
        />
      ) : null}
    </div>
  );
}
