"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  Clock,
  Info,
  Pencil,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Field, Input } from "@/components/ui/Input";
import type { CalendarDay, RoomType } from "@/lib/types";
import {
  clamp,
  formatDateLong,
  formatINR,
  percentChange,
} from "@/lib/format";
import { cn } from "@/lib/cn";

function reasonIcon(reason: string) {
  if (reason.includes("Forecast")) return TrendingUp;
  if (reason.includes("Competitor")) return Building2;
  if (reason.includes("Last-minute")) return Clock;
  if (reason.includes("weekend") || reason.includes("Long weekend"))
    return CalendarDays;
  if (
    /Christmas|New Year|Makar|Republic|Jaipur|Festival/.test(reason)
  )
    return Sparkles;
  return Info;
}

interface DayDetailModalProps {
  open: boolean;
  onClose: () => void;
  day: CalendarDay | null;
  roomType: RoomType;
  onAccept: () => void;
  onEdit: (price: number) => void;
  onReject: () => void;
}

export function DayDetailModal({
  open,
  onClose,
  day,
  roomType,
  onAccept,
  onEdit,
  onReject,
}: DayDetailModalProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(() =>
    day ? String(day.suggestedPrice) : "",
  );
  const [error, setError] = useState<string | null>(null);

  if (!day) return null;

  const change = percentChange(day.currentPrice, day.suggestedPrice);
  const span = roomType.ceiling - roomType.floor;
  const suggestedPct = clamp(
    span > 0 ? ((day.suggestedPrice - roomType.floor) / span) * 100 : 50,
    0,
    100,
  );

  const submitEdit = () => {
    const parsed = Number(value);
    if (value.trim() === "" || !Number.isFinite(parsed)) {
      setError("Enter a valid price.");
      return;
    }
    if (parsed < roomType.floor || parsed > roomType.ceiling) {
      setError(
        `Price must be between ${formatINR(roomType.floor)} and ${formatINR(
          roomType.ceiling,
        )}.`,
      );
      return;
    }
    setError(null);
    onEdit(Math.round(parsed));
  };

  const statusBadge =
    day.status === "accepted" ? (
      <Badge variant="emerald">Accepted</Badge>
    ) : day.status === "edited" ? (
      <Badge variant="amber">Edited</Badge>
    ) : day.status === "rejected" ? (
      <Badge variant="rose">Rejected</Badge>
    ) : (
      <Badge variant="neutral">Pending review</Badge>
    );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={formatDateLong(day.date)}
      description={`${roomType.name}${
        day.eventName ? ` · ${day.eventName}` : ""
      }`}
      size="lg"
      footer={
        editing ? (
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button onClick={submitEdit}>
              <Check className="h-4 w-4" />
              Save price
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              variant="ghost"
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              onClick={onReject}
            >
              <X className="h-4 w-4" />
              Reject
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setEditing(true);
                setValue(String(day.suggestedPrice));
                setError(null);
              }}
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button onClick={onAccept}>
              <Check className="h-4 w-4" />
              Accept {formatINR(day.suggestedPrice)}
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500">
            Recommended room-night price
          </p>
          {statusBadge}
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Current price</p>
            <p className="tnum mt-1 text-lg font-semibold text-slate-400 line-through">
              {formatINR(day.currentPrice)}
            </p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-indigo-500 shadow-sm ring-1 ring-slate-200">
            <ArrowRight className="h-4 w-4" />
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-indigo-600">
              Dynaprix suggests
            </p>
            <p className="tnum mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {formatINR(day.suggestedPrice)}
            </p>
            <span
              className={cn(
                "mt-1 inline-flex items-center gap-0.5 text-xs font-semibold",
                change >= 0 ? "text-emerald-600" : "text-rose-600",
              )}
            >
              <ArrowUpRight
                className={cn("h-3 w-3", change < 0 && "rotate-90")}
              />
              {change >= 0 ? "+" : ""}
              {Math.round(change)}% vs current
            </span>
          </div>
        </div>

        {day.status !== "pending" ? (
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
            This night is <strong>{day.status}</strong>
            {day.finalPrice
              ? ` at ${formatINR(day.finalPrice)}`
              : ""}
            . You can still change it below.
          </div>
        ) : null}

        <section>
          <h3 className="text-sm font-semibold text-slate-900">
            Why this price?
          </h3>
          <ul className="mt-2 space-y-2">
            {day.reasonCodes.map((reason) => {
              const Icon = reasonIcon(reason);
              return (
                <li
                  key={reason}
                  className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3 py-2"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm text-slate-700">{reason}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Forecast occupancy
            </h3>
            <span className="tnum text-sm font-semibold text-slate-900">
              {day.forecastOccupancy}%
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Likely range {day.occupancyLow}%–{day.occupancyHigh}%
          </p>
          <div className="relative mt-3 h-2 rounded-full bg-slate-100">
            <div
              className="absolute inset-y-0 rounded-full bg-indigo-200"
              style={{
                left: `${day.occupancyLow}%`,
                width: `${Math.max(day.occupancyHigh - day.occupancyLow, 2)}%`,
              }}
            />
            <div
              className="absolute -top-1 h-4 w-1 rounded-full bg-indigo-600"
              style={{ left: `calc(${day.forecastOccupancy}% - 2px)` }}
            />
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Floor {formatINR(roomType.floor)}</span>
            <span>Ceiling {formatINR(roomType.ceiling)}</span>
          </div>
          <div className="relative mt-2 h-2.5 rounded-full bg-gradient-to-r from-sky-200 via-amber-200 to-rose-200">
            <div
              className="absolute -top-1 h-4.5 w-1.5 rounded-full bg-slate-900 ring-2 ring-white"
              style={{ left: `calc(${suggestedPct}% - 3px)` }}
            />
          </div>
          <p className="mt-1.5 text-center text-xs text-slate-500">
            Suggested {formatINR(day.suggestedPrice)} sits within your guardrails
          </p>
        </section>

        {editing ? (
          <section className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
            <Field
              label="Set your own price"
              htmlFor="custom-price"
              hint={`Allowed range ${formatINR(roomType.floor)} – ${formatINR(
                roomType.ceiling,
              )}`}
              error={error ?? undefined}
            >
              <Input
                id="custom-price"
                type="number"
                inputMode="numeric"
                min={roomType.floor}
                max={roomType.ceiling}
                step={50}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submitEdit();
                }}
              />
            </Field>
          </section>
        ) : null}
      </div>
    </Modal>
  );
}
