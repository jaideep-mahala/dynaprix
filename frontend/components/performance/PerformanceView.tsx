"use client";

import type { ComponentType } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Clock,
  IndianRupee,
  Info,
  Tag,
  Target,
  ThumbsUp,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { ChartSkeleton } from "@/components/ui/Skeleton";
import { RevPARChart } from "@/components/charts/RevPARChart";
import { useFakeLoading } from "@/lib/use-fake-loading";
import {
  monthlyPerformance,
  performanceSummary,
} from "@/lib/mock/performance";
import { formatINR, formatINRShort, percentChange } from "@/lib/format";
import { cn } from "@/lib/cn";

function RevenueMiniChart() {
  const data = monthlyPerformance.map((month) => ({
    month: month.month,
    thisYear: month.revenue,
    lastYear: month.lastYearRevenue,
  }));
  return (
    <div className="h-[210px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
          barGap={3}
        >
          <CartesianGrid vertical={false} stroke="#eef2f7" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(value) => formatINRShort(Number(value))}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            width={50}
          />
          <Tooltip
            formatter={(value) => formatINR(Number(value))}
            cursor={{ fill: "rgba(99,102,241,0.06)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              fontSize: 12,
            }}
          />
          <Bar
            dataKey="lastYear"
            name="Last year"
            fill="#e2e8f0"
            radius={[4, 4, 0, 0]}
            maxBarSize={16}
          />
          <Bar
            dataKey="thisYear"
            name="This year"
            fill="#6366f1"
            radius={[4, 4, 0, 0]}
            maxBarSize={16}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function OccupancyMiniChart() {
  const data = monthlyPerformance.map((month) => ({
    month: month.month,
    thisYear: month.occupancy,
    lastYear: month.lastYearOccupancy,
  }));
  return (
    <div className="h-[210px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke="#eef2f7" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[50, 100]}
            tickFormatter={(value) => `${value}%`}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip
            formatter={(value) => `${value}%`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              fontSize: 12,
            }}
          />
          <Line
            type="monotone"
            dataKey="lastYear"
            name="Last year"
            stroke="#cbd5e1"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="thisYear"
            name="This year"
            stroke="#0ea5e9"
            strokeWidth={2.5}
            dot={{ r: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const toneClasses = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  sky: "bg-sky-50 text-sky-600",
};

function ProofCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
  tone: keyof typeof toneClasses;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg",
          toneClasses[tone],
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
      <p className="tnum mt-0.5 text-lg font-semibold text-slate-900">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
    </div>
  );
}

export function PerformanceView() {
  const loading = useFakeLoading();
  const deltas = {
    revenue: percentChange(
      performanceSummary.revenuePrev,
      performanceSummary.revenue,
    ),
    occupancy: percentChange(
      performanceSummary.occupancyPrev,
      performanceSummary.occupancy,
    ),
    adr: percentChange(performanceSummary.adrPrev, performanceSummary.adr),
    revpar: percentChange(
      performanceSummary.revparPrev,
      performanceSummary.revpar,
    ),
  };

  return (
    <div>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
          Performance
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Did Dynaprix earn you more?
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatINR(performanceSummary.revenue)}
          delta={deltas.revenue}
          deltaLabel="vs last year"
          icon={IndianRupee}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Occupancy"
          value={`${performanceSummary.occupancy}%`}
          delta={deltas.occupancy}
          deltaLabel="vs last year"
          icon={Users}
          iconClassName="bg-sky-50 text-sky-600"
        />
        <StatCard
          label="ADR"
          value={formatINR(performanceSummary.adr)}
          delta={deltas.adr}
          deltaLabel="vs last year"
          icon={Tag}
          iconClassName="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="RevPAR"
          value={formatINR(performanceSummary.revpar)}
          delta={deltas.revpar}
          deltaLabel="vs last year"
          icon={TrendingUp}
          iconClassName="bg-indigo-50 text-indigo-600"
        />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div>
            <CardTitle>RevPAR, this year vs last year</CardTitle>
            <CardDescription>
              Monthly revenue per available room
            </CardDescription>
          </div>
          <Badge variant="emerald">
            +{deltas.revpar.toFixed(1)}% RevPAR
          </Badge>
        </CardHeader>
        <CardContent>
          {loading ? (
            <ChartSkeleton height="h-[300px]" />
          ) : (
            <RevPARChart data={monthlyPerformance} />
          )}
        </CardContent>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Revenue by month</CardTitle>
              <CardDescription>This year vs last year</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height="h-[210px]" />
            ) : (
              <RevenueMiniChart />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Occupancy by month</CardTitle>
              <CardDescription>This year vs last year</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height="h-[210px]" />
            ) : (
              <OccupancyMiniChart />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <div>
            <CardTitle>Pilot proof</CardTitle>
            <CardDescription>
              The four measures we track during the pilot.
            </CardDescription>
          </div>
          <Badge variant="indigo">62-day pilot</Badge>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ProofCard
              icon={Target}
              label="Forecast accuracy (WAPE)"
              value={`${performanceSummary.forecastWape}%`}
              sub={`vs ${performanceSummary.baselineWape}% baseline`}
              tone="indigo"
            />
            <ProofCard
              icon={ThumbsUp}
              label="Acceptance rate"
              value={`${performanceSummary.acceptanceRate}%`}
              sub="of suggestions accepted"
              tone="emerald"
            />
            <ProofCard
              icon={TrendingUp}
              label="Revenue effect"
              value={`${deltas.revpar >= 0 ? "+" : ""}${deltas.revpar.toFixed(
                1,
              )}%`}
              sub={`+${formatINR(performanceSummary.revenueUplift)} vs old pricing`}
              tone="amber"
            />
            <ProofCard
              icon={Clock}
              label="Time saved"
              value={`${performanceSummary.hoursSavedPerWeek} hrs`}
              sub="per week · before 8 → after 3"
              tone="sky"
            />
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <p>
          With a small pilot, results are indicative, not statistically
          conclusive.
        </p>
      </div>
    </div>
  );
}
