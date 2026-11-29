"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  ExternalLink,
  Info,
  Plus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChartSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { CompetitorChart } from "@/components/charts/CompetitorChart";
import { useFakeLoading } from "@/lib/use-fake-loading";
import {
  competitorAverage,
  competitorRateOn,
  competitors as initialCompetitors,
} from "@/lib/mock/competitors";
import { calendarByRoom } from "@/lib/mock/calendar";
import { buildDateRange } from "@/lib/mock/util";
import type { Competitor } from "@/lib/types";
import {
  addDays,
  diffDays,
  formatDate,
  formatINR,
  parseISO,
  percentChange,
  todayISO,
  uid,
} from "@/lib/format";
import { cn } from "@/lib/cn";

export function CompetitorsView() {
  const [comps, setComps] = useState<Competitor[]>(initialCompetitors);
  const [addOpen, setAddOpen] = useState(false);
  const [ratesOpen, setRatesOpen] = useState(false);
  const [form, setForm] = useState({ name: "", stars: "4", link: "" });
  const [rateValues, setRateValues] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const loading = useFakeLoading();

  const today = todayISO();

  const ourAvg7 = useMemo(() => {
    const days = calendarByRoom.deluxe.filter(
      (day) => day.date >= today && day.date < addDays(today, 7),
    );
    if (days.length === 0) return 0;
    return (
      days.reduce((sum, day) => sum + day.suggestedPrice, 0) / days.length
    );
  }, [today]);

  const rows = comps.map((competitor) => {
    const avg7 = competitorAverage(competitor, today, 7);
    return {
      competitor,
      todayRate: competitorRateOn(competitor, today) ?? 0,
      avg7,
      vsYou: percentChange(ourAvg7, avg7),
      updatedDays: diffDays(competitor.lastUpdated, today),
    };
  });

  const insight = useMemo(() => {
    const dayOfWeek = parseISO(today).getDay();
    const saturdayOffset = (6 - dayOfWeek + 7) % 7;
    const saturday = addDays(today, saturdayOffset);
    const sunday = addDays(saturday, 1);
    const weekend = [saturday, sunday];

    const ourRates = calendarByRoom.deluxe
      .filter((day) => weekend.includes(day.date))
      .map((day) => day.suggestedPrice);
    const our =
      ourRates.reduce((sum, value) => sum + value, 0) / ourRates.length;

    const compRates = comps
      .map((competitor) => {
        const values = competitor.rates
          .filter((rate) => weekend.includes(rate.date))
          .map((rate) => rate.rate);
        if (values.length === 0) return 0;
        return values.reduce((sum, value) => sum + value, 0) / values.length;
      })
      .filter((value) => value > 0);
    const compAvg =
      compRates.reduce((sum, value) => sum + value, 0) / compRates.length;

    const below = our < compAvg;
    return {
      our,
      compAvg,
      below,
      pct: Math.abs(Math.round(percentChange(compAvg, our))),
      saturday,
      sunday,
    };
  }, [comps, today]);

  const openRates = () => {
    const values: Record<string, string> = {};
    for (const competitor of comps) {
      values[competitor.id] = String(
        competitorRateOn(competitor, today) ??
          Math.round(competitorAverage(competitor, today, 7)),
      );
    }
    setRateValues(values);
    setRatesOpen(true);
  };

  const addCompetitor = () => {
    if (!form.name.trim()) return;
    const stars = Number(form.stars);
    const base = 2200 + stars * 620;
    const rates = buildDateRange(today, 30).map((iso) => {
      const dayOfWeek = parseISO(iso).getDay();
      const weekend =
        dayOfWeek === 6 ? 1.16 : dayOfWeek === 5 ? 1.06 : dayOfWeek === 0 ? 1.08 : 1;
      return { date: iso, rate: Math.round((base * weekend) / 50) * 50 };
    });
    const newCompetitor: Competitor = {
      id: uid("comp"),
      name: form.name.trim(),
      stars,
      distanceKm: 1.5,
      rates,
      lastUpdated: today,
      link: form.link.trim() || undefined,
    };
    setComps((current) => [...current, newCompetitor]);
    setForm({ name: "", stars: "4", link: "" });
    setAddOpen(false);
    toast("Competitor added");
  };

  const saveRates = () => {
    setComps((current) =>
      current.map((competitor) => {
        const parsed = Number(rateValues[competitor.id]);
        if (!Number.isFinite(parsed) || parsed <= 0) return competitor;
        const rounded = Math.round(parsed / 50) * 50;
        return {
          ...competitor,
          lastUpdated: today,
          rates: competitor.rates.map((rate) =>
            rate.date === today ? { ...rate, rate: rounded } : rate,
          ),
        };
      }),
    );
    setRatesOpen(false);
    toast("This week's rates updated");
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Competitor Rates
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Your rate vs your comp set, next 30 days.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={openRates}>
            <RefreshCw className="h-4 w-4" />
            Update this week&apos;s rates
          </Button>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add competitor
          </Button>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div>
            <CardTitle>Rate comparison</CardTitle>
            <CardDescription>
              Deluxe Room · your suggested rate against the comp set
            </CardDescription>
          </div>
          <Badge variant="indigo">Next 30 days</Badge>
        </CardHeader>
        <CardContent>
          {loading ? (
            <ChartSkeleton height="h-[340px]" />
          ) : (
            <CompetitorChart competitors={comps} />
          )}
        </CardContent>
      </Card>

      <Card className="mt-4 overflow-hidden border-indigo-100 bg-gradient-to-r from-indigo-50 to-violet-50">
        <div className="flex items-start gap-3 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100">
            {insight.below ? (
              <TrendingDown className="h-4 w-4" />
            ) : (
              <TrendingUp className="h-4 w-4" />
            )}
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              You are priced {insight.pct}%{" "}
              {insight.below ? "below" : "above"} the comp set average this
              weekend
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Comp set average {formatINR(insight.compAvg)} vs your{" "}
              {formatINR(insight.our)} for {formatDate(insight.saturday)}–
              {formatDate(insight.sunday)}.
            </p>
          </div>
        </div>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <div>
            <CardTitle>Your comp set</CardTitle>
            <CardDescription>
              Rates are entered by you weekly, so there is no scraping.
            </CardDescription>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Info className="h-3.5 w-3.5" />
            {comps.length} properties
          </span>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {comps.length === 0 ? (
            <div className="px-5 pb-5">
              <EmptyState
                icon={Building2}
                title="No competitors yet"
                description="Add 3–5 nearby properties to compare your rates."
                action={
                  <Button onClick={() => setAddOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Add competitor
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-3 font-semibold">Competitor</th>
                    <th className="px-3 py-3 font-semibold">Distance</th>
                    <th className="px-3 py-3 text-right font-semibold">
                      Today
                    </th>
                    <th className="px-3 py-3 text-right font-semibold">
                      Next 7 days
                    </th>
                    <th className="px-3 py-3 text-right font-semibold">
                      vs you
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Last updated
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ competitor, todayRate, avg7, vsYou, updatedDays }) => (
                    <tr
                      key={competitor.id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                            <Building2 className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-medium text-slate-900">
                              {competitor.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {competitor.stars}★ hotel
                            </p>
                          </div>
                          {competitor.link ? (
                            <a
                              href={competitor.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 transition hover:text-indigo-600"
                              aria-label={`Open ${competitor.name} listing`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {competitor.distanceKm} km
                      </td>
                      <td className="tnum px-3 py-3 text-right font-medium text-slate-900">
                        {formatINR(todayRate)}
                      </td>
                      <td className="tnum px-3 py-3 text-right text-slate-700">
                        {formatINR(avg7)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Badge
                          variant={vsYou >= 0 ? "amber" : "sky"}
                          className="tnum"
                        >
                          {vsYou >= 0 ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          {vsYou >= 0 ? "+" : ""}
                          {Math.round(vsYou)}%
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-slate-500">
                        {updatedDays <= 0
                          ? "Today"
                          : `${updatedDays} day${updatedDays > 1 ? "s" : ""} ago`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add competitor"
        description="Add a nearby property to your comp set."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addCompetitor} disabled={!form.name.trim()}>
              Add competitor
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Property name" htmlFor="comp-name" required>
            <Input
              id="comp-name"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              placeholder="e.g. Hotel Pearl Vista"
            />
          </Field>
          <Field label="Star level" htmlFor="comp-stars">
            <Select
              id="comp-stars"
              value={form.stars}
              onChange={(event) =>
                setForm((current) => ({ ...current, stars: event.target.value }))
              }
            >
              <option value="3">3-star</option>
              <option value="4">4-star</option>
              <option value="5">5-star</option>
            </Select>
          </Field>
          <Field
            label="Listing link (optional)"
            htmlFor="comp-link"
            hint="Booking.com, Airbnb or the property's own site."
          >
            <Input
              id="comp-link"
              type="url"
              value={form.link}
              onChange={(event) =>
                setForm((current) => ({ ...current, link: event.target.value }))
              }
              placeholder="https://"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={ratesOpen}
        onClose={() => setRatesOpen(false)}
        title="Update this week's rates"
        description="Enter each competitor's current nightly rate. Once a week is enough."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRatesOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveRates}>Save rates</Button>
          </div>
        }
      >
        <div className="space-y-3">
          {comps.map((competitor) => (
            <Field key={competitor.id} label={competitor.name}>
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                step={50}
                value={rateValues[competitor.id] ?? ""}
                onChange={(event) =>
                  setRateValues((current) => ({
                    ...current,
                    [competitor.id]: event.target.value,
                  }))
                }
              />
            </Field>
          ))}
          <p
            className={cn(
              "rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500",
            )}
          >
            Rates are entered by you weekly, so there is no scraping.
          </p>
        </div>
      </Modal>
    </div>
  );
}
