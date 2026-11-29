"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ForecastChart() {
  return (
    <section className="panel">
      <h2>Demand outlook</h2>
      <p className="muted">No forecast data is available yet.</p>
      <div style={{ height: 280, width: "100%" }}>
        <ResponsiveContainer>
          <LineChart data={[]}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Line dataKey="demand" stroke="#18785b" /></LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
