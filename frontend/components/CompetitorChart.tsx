"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function CompetitorChart() {
  return (
    <section className="panel">
      <h2>Market rate comparison</h2>
      <p className="muted">Connect competitor rate data to see a comparison.</p>
      <div style={{ height: 280, width: "100%" }}>
        <ResponsiveContainer>
          <BarChart data={[]}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="price" fill="#18785b" /></BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
