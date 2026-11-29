"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  CalendarDays,
  Settings,
  TrendingUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { property } from "@/lib/mock/property";

const navItems = [
  { href: "/calendar", label: "Pricing Calendar", icon: CalendarDays },
  { href: "/competitors", label: "Competitors", icon: Building2 },
  { href: "/forecast", label: "Forecast", icon: TrendingUp },
  { href: "/performance", label: "Performance", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  onNavigate?: () => void;
  onClose?: () => void;
  showClose?: boolean;
}

export function Sidebar({ onNavigate, onClose, showClose }: SidebarProps) {
  const pathname = usePathname();
  const daysLeft = property.plan.trialDaysLeft;
  const progress = Math.round((daysLeft / 90) * 100);

  return (
    <aside className="flex h-full w-full flex-col bg-gradient-to-b from-slate-950 via-slate-950 to-indigo-950 text-slate-300">
      <div className="flex items-center justify-between px-5 py-5">
        <Link
          href="/calendar"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-900/40">
            <TrendingUp className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            dynaprix
          </span>
        </Link>
        {showClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <X className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3" aria-label="Main navigation">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                active
                  ? "bg-gradient-to-r from-indigo-500/25 to-violet-500/10 text-white ring-1 ring-inset ring-white/10"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
              )}
            >
              <Icon
                className={cn(
                  "h-4.5 w-4.5 shrink-0",
                  active
                    ? "text-indigo-300"
                    : "text-slate-500 group-hover:text-slate-300",
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
              Pilot plan
            </span>
            <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              Active
            </span>
          </div>
          <p className="mt-2 text-sm font-medium text-white">
            Free pilot: {daysLeft} days left
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-400"
              style={{ width: `${Math.max(progress, 6)}%` }}
            />
          </div>
          <Link
            href="/settings"
            onClick={onNavigate}
            className="mt-3 inline-flex text-xs font-medium text-indigo-300 transition hover:text-indigo-200"
          >
            View billing →
          </Link>
        </div>
      </div>
    </aside>
  );
}
