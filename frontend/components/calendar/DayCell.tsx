"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Pencil,
  XCircle,
} from "lucide-react";
import type { CalendarDay, DayStatus } from "@/lib/types";
import { formatDate, formatINR, parseISO, percentChange } from "@/lib/format";
import { cn } from "@/lib/cn";

const demandTint: Record<CalendarDay["demandLevel"], string> = {
  low: "border-sky-100 bg-sky-50/70 hover:bg-sky-50",
  medium: "border-amber-100 bg-amber-50/70 hover:bg-amber-50",
  high: "border-rose-100 bg-rose-50/70 hover:bg-rose-50",
};

const demandBar: Record<CalendarDay["demandLevel"], string> = {
  low: "bg-sky-500",
  medium: "bg-amber-500",
  high: "bg-rose-500",
};

const statusMeta: Record<
  DayStatus,
  { icon: typeof Clock; color: string; label: string }
> = {
  pending: { icon: Clock, color: "text-slate-400", label: "Pending" },
  accepted: { icon: CheckCircle2, color: "text-emerald-600", label: "Accepted" },
  edited: { icon: Pencil, color: "text-amber-600", label: "Edited" },
  rejected: { icon: XCircle, color: "text-rose-500", label: "Rejected" },
};

interface DayCellProps {
  day: CalendarDay;
  onClick: () => void;
}

export function DayCell({ day, onClick }: DayCellProps) {
  const dateNumber = parseISO(day.date).getDate();
  const change = percentChange(day.currentPrice, day.suggestedPrice);
  const isUp = change >= 0;
  const status = statusMeta[day.status];
  const StatusIcon = status.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${formatDate(day.date)}, suggested ${formatINR(
        day.suggestedPrice,
      )}, ${status.label}`}
      className={cn(
        "group relative flex h-full min-h-[124px] flex-col rounded-xl border p-2 text-left transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1",
        demandTint[day.demandLevel],
        day.isPast ? "opacity-60" : "hover:-translate-y-0.5 hover:shadow-md",
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-xs font-semibold text-slate-600">
          {dateNumber}
        </span>
        <span title={status.label}>
          <StatusIcon className={cn("h-3.5 w-3.5", status.color)} />
        </span>
      </div>

      {day.eventName ? (
        <span className="mt-1 inline-block max-w-full truncate rounded bg-violet-100 px-1.5 py-0.5 text-[9px] font-semibold text-violet-700">
          {day.eventName}
        </span>
      ) : null}

      <div className="mt-auto pt-1.5">
        <p className="tnum text-[10px] text-slate-400">
          was {formatINR(day.currentPrice)}
        </p>
        <p className="tnum text-[15px] font-bold leading-tight text-slate-900">
          {formatINR(day.suggestedPrice)}
        </p>
        <div className="mt-1 flex items-center justify-between gap-1">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-[10px] font-semibold",
              isUp ? "text-emerald-600" : "text-rose-600",
            )}
          >
            {isUp ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(Math.round(change))}%
          </span>
          <span className="tnum text-[10px] font-medium text-slate-500">
            {day.forecastOccupancy}%
          </span>
        </div>
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/70 ring-1 ring-inset ring-slate-200/60">
          <div
            className={cn("h-full rounded-full", demandBar[day.demandLevel])}
            style={{ width: `${day.forecastOccupancy}%` }}
          />
        </div>
      </div>
    </button>
  );
}
