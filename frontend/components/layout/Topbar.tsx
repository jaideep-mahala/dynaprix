"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  Menu,
  Plus,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Tooltip } from "@/components/ui/Tooltip";
import { property } from "@/lib/mock/property";
import { cn } from "@/lib/cn";

function PropertySwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div className="relative min-w-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex max-w-[62vw] items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 text-left transition hover:border-slate-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:max-w-none"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Building2 className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-slate-900">
            {property.name}
          </span>
          <span className="hidden truncate text-xs text-slate-500 sm:block">
            {property.city}, {property.state} · {property.totalRooms} rooms
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-slate-400 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="animate-pop absolute left-0 top-full z-40 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5">
            <Check className="h-4 w-4 text-indigo-600" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {property.name}
              </p>
              <p className="text-xs text-slate-500">Current property</p>
            </div>
          </div>
          <Link
            href="/onboarding"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
          >
            <Plus className="h-4 w-4" />
            Add property
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-slate-200 bg-white/80 px-3 backdrop-blur-md md:gap-3 md:px-6">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <PropertySwitcher />

      <div className="ml-auto flex items-center gap-2 md:gap-3">
        <Tooltip
          content="Dynaprix recommends. You apply prices yourself on your booking channels."
          side="bottom"
        >
          <Badge
            variant="violet"
            className="cursor-default gap-1.5 px-2.5 py-1 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Suggestion mode</span>
            <span className="sm:hidden">Suggest</span>
          </Badge>
        </Tooltip>

        <Tooltip content="3 new suggestions need your review" side="bottom">
          <button
            type="button"
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>
        </Tooltip>

        <Tooltip content="Ananya Rathore · Owner" side="bottom">
          <button
            type="button"
            aria-label="Account menu"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white shadow-sm ring-2 ring-white transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            AR
          </button>
        </Tooltip>
      </div>
    </header>
  );
}
