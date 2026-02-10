'use client';

import { StatCards } from "./_components/stat-cards";
import { ActivityChart } from "./_components/activity-chart";
import { RecentEvents } from "./_components/recent-events";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Vue d&apos;ensemble de la plateforme Junea
        </p>
      </div>
      <StatCards />
      <ActivityChart />
      <RecentEvents />
    </div>
  );
}
