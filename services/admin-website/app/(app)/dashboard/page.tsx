'use client';

import { Suspense } from "react";
import { StatCards } from "./_components/stat-cards";
import { ActivityChart } from "./_components/activity-chart";
import { RecentEvents } from "./_components/recent-events";

function DashboardHeader() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const date = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
        {greeting}
      </h1>
      <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
        {date}
      </p>
    </div>
  );
}

export default function DashboardPage() {

  return (
    <div className="flex flex-col gap-8 p-8">
      <Suspense fallback={<div className="h-16" />}>
        <DashboardHeader />
      </Suspense>
      <StatCards />
      <ActivityChart />
      <RecentEvents />
    </div>
  );
}
