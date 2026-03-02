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
      <div className="card-surface p-6">
        <div className="mb-5 h-5 w-48 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
        <div className="h-[280px] animate-pulse rounded-xl bg-slate-50 dark:bg-slate-800/50" />
      </div>
    );
  }

  return (
    <div className="card-surface p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
          Activité
        </h2>
        <span className="text-[12px] font-medium text-slate-400 dark:text-slate-500">
          30 derniers jours
        </span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -24, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--color-slate-100, #f1f5f9)"
          />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "var(--font-mono)" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "var(--font-mono)" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            labelFormatter={(label) => formatDate(String(label))}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              fontSize: "13px",
              fontFamily: "var(--font-sans)",
              padding: "8px 12px",
            }}
            cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", fontFamily: "var(--font-sans)" }}
            iconType="circle"
            iconSize={8}
          />
          <Bar dataKey="mariages" name="Mariages" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={12} />
          <Bar dataKey="rsvps" name="RSVPs" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={12} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
