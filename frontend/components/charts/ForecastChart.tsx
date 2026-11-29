"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ForecastPoint } from "@/lib/types";
import { formatDate } from "@/lib/format";

const EVENT_SHORT: Record<string, string> = {
  Christmas: "Christmas",
  "New Year's Eve": "NYE",
  "New Year's Day": "New Year",
  "Makar Sankranti": "Sankranti",
  "Jaipur Literature Festival": "JLF",
  "Republic Day": "Republic Day",
};

interface ForecastTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ payload: ForecastPoint & { label: string } }>;
}

function ForecastTooltip({ active, payload, label }: ForecastTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-slate-900">{label}</p>
      <p className="mt-1 text-slate-600">
        Expected{" "}
        <span className="font-semibold text-indigo-600">{point.expected}%</span>
      </p>
      <p className="text-slate-500">
        Range {point.low}%–{point.high}%
      </p>
      {point.eventName ? (
        <p className="mt-1 font-medium text-violet-600">{point.eventName}</p>
      ) : null}
    </div>
  );
}

export function ForecastChart({ points }: { points: ForecastPoint[] }) {
  const data = points.map((point) => ({
    ...point,
    label: formatDate(point.date),
    range: Math.max(point.high - point.low, 0),
  }));

  const seen = new Set<string>();
  const markers = points.filter((point) => {
    if (!point.eventName || seen.has(point.eventName)) return false;
    seen.add(point.eventName);
    return true;
  });

  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 16, right: 12, left: 4, bottom: 4 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="#e2e8f0"
            strokeDasharray="3 3"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={{ stroke: "#e2e8f0" }}
            minTickGap={28}
          />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip content={<ForecastTooltip />} />
          <Area
            type="monotone"
            dataKey="low"
            stackId="range"
            stroke="none"
            fill="transparent"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="range"
            stackId="range"
            stroke="none"
            fill="#6366f1"
            fillOpacity={0.16}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="expected"
            stroke="#4f46e5"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4 }}
          />
          {markers.map((marker) => (
            <ReferenceLine
              key={marker.eventName}
              x={formatDate(marker.date)}
              stroke="#a78bfa"
              strokeDasharray="4 4"
              label={{
                value: EVENT_SHORT[marker.eventName ?? ""] ?? marker.eventName,
                position: "insideTopRight",
                angle: -90,
                fill: "#7c3aed",
                fontSize: 10,
              }}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
