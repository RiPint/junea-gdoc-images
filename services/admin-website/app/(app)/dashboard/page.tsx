'use client';

import { useState, useEffect } from "react";
import { StatCards } from "./_components/stat-cards";
import { ActivityChart } from "./_components/activity-chart";
import { RecentEvents } from "./_components/recent-events";

function useClientDate() {
  const [info, setInfo] = useState({ greeting: "Bonjour", date: "" });

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
    const date = now.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    setInfo({ greeting, date });
  }, []);

  return info;
}

export default function DashboardPage() {
  const { greeting, date } = useClientDate();

  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
          {greeting}
        </h1>
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
          {date || "\u00a0"}
        </p>
      </div>
      <StatCards />
      <ActivityChart />
      <RecentEvents />
    </div>
  );
}
