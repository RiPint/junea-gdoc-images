'use client';

import { StatCards } from "./_components/stat-cards";
import { ActivityChart } from "./_components/activity-chart";
import { RecentEvents } from "./_components/recent-events";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Bonjour";
  if (hour < 18) return "Bon après-midi";
  return "Bonsoir";
}

function getFormattedDate() {
  return new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const greeting = getGreeting();
  const date = getFormattedDate();

  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
          {greeting}
        </h1>
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
          {date}
        </p>
      </div>
      <StatCards />
      <ActivityChart />
      <RecentEvents />
    </div>
  );
}
