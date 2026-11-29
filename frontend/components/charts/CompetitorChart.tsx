"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Competitor } from "@/lib/types";
import { calendarByRoom } from "@/lib/mock/calendar";
import { competitorRateOn } from "@/lib/mock/competitors";
import { formatDate, formatINR, formatINRShort, todayISO } from "@/lib/format";

const PALETTE = ["#0ea5e9", "#f59e0b", "#10b981", "#ec4899", "#8b5cf6"];

export function CompetitorChart({ competitors }: { competitors: Competitor[] }) {
  const start = todayISO();
  const days = calendarByRoom.deluxe
    .filter((day) => day.date >= start)
    .slice(0, 30);

  const data = days.map((day) => {
    const row: Record<string, string | number> = {
      date: day.date,
      label: formatDate(day.date),
      you: day.suggestedPrice,
    };
    for (const competitor of competitors) {
      row[competitor.id] = competitorRateOn(competitor, day.date) ?? 0;
    }
    return row;
  });

  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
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
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(value) => formatINRShort(Number(value))}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            width={58}
            domain={["auto", "auto"]}
          />
          <Tooltip
            formatter={(value) => formatINR(Number(value))}
            labelFormatter={(label) => String(label)}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={28}
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
          />
          <Line
            type="monotone"
            dataKey="you"
            name="You (suggested)"
            stroke="#4f46e5"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 4 }}
          />
          {competitors.map((competitor, index) => (
            <Line
              key={competitor.id}
              type="monotone"
              dataKey={competitor.id}
              name={competitor.name}
              stroke={PALETTE[index % PALETTE.length]}
              strokeWidth={1.75}
              strokeDasharray={index % 2 === 0 ? undefined : "4 3"}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
