import type { ComponentType } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

interface StatCardProps {
  label: string;
  value: string;
  delta?: number;
  deltaLabel?: string;
  hint?: string;
  icon?: ComponentType<{ className?: string }>;
  iconClassName?: string;
}

export function StatCard({
  label,
  value,
  delta,
  deltaLabel,
  hint,
  icon: Icon,
  iconClassName,
}: StatCardProps) {
  const isPositive = (delta ?? 0) >= 0;

  return (
    <Card className="p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon ? (
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600",
              iconClassName,
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>
      <p className="tnum mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>
      <div className="mt-2 flex min-h-[20px] flex-wrap items-center gap-2">
        {typeof delta === "number" ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold",
              isPositive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700",
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(delta).toFixed(1)}%
          </span>
        ) : null}
        {deltaLabel ? (
          <span className="text-xs text-slate-400">{deltaLabel}</span>
        ) : null}
        {hint ? <span className="text-xs text-slate-400">{hint}</span> : null}
      </div>
    </Card>
  );
}
