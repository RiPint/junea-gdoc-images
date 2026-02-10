'use client';

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useAdminActivity } from "@/hooks/use-admin-activity";

function buildChartData(
  weddings: Array<{ date: string; count: number }>,
  rsvps: Array<{ date: string; count: number }>
) {
  const map = new Map<string, { date: string; mariages: number; rsvps: number }>();

  // Fill last 30 days
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    map.set(key, { date: key, mariages: 0, rsvps: 0 });
  }

  for (const w of weddings) {
    const entry = map.get(w.date);
    if (entry) entry.mariages = w.count;
  }
  for (const r of rsvps) {
    const entry = map.get(r.date);
    if (entry) entry.rsvps = r.count;
  }

  return Array.from(map.values());
}

function formatDate(dateStr: string | number) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function ActivityChart() {
  const { data, isLoading } = useAdminActivity();

  const chartData = useMemo(() => {
    if (!data) return [];
    return buildChartData(data.weddings, data.rsvps);
  }, [data]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 h-5 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-[300px] animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        Activité (30 derniers jours)
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 12, fill: "#94a3b8" }}
            interval="preserveStartEnd"
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#94a3b8" }}
          />
          <Tooltip
            labelFormatter={(label) => formatDate(String(label))}
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              fontSize: "13px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "13px" }} />
          <Bar dataKey="mariages" name="Mariages" fill="#ec4899" radius={[4, 4, 0, 0]} />
          <Bar dataKey="rsvps" name="RSVPs" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
