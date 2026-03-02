'use client';

import { useAdminStats } from "@/hooks/use-admin-stats";

const stats = [
  {
    key: "weddings",
    label: "Mariages",
    icon: "favorite",
    iconColor: "text-rose-500",
    iconBg: "bg-rose-50 dark:bg-rose-950/40",
    isCurrency: false,
  },
  {
    key: "guests",
    label: "Invités",
    icon: "group",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-50 dark:bg-blue-950/40",
    isCurrency: false,
  },
  {
    key: "rsvpAccepted",
    label: "RSVP acceptés",
    icon: "check_circle",
    iconColor: "text-emerald-500",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
    isCurrency: false,
  },
  {
    key: "contributionsTotal",
    label: "Contributions",
    icon: "payments",
    iconColor: "text-amber-500",
    iconBg: "bg-amber-50 dark:bg-amber-950/40",
    isCurrency: true,
  },
] as const;

function formatValue(value: number, isCurrency?: boolean) {
  if (isCurrency) {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }).format(value);
  }
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function StatCards() {
  const { data, isLoading } = useAdminStats();

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.key}
          className="card-surface p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.iconBg}`}>
              <span className={`material-symbols-outlined text-[18px] ${stat.iconColor}`}>
                {stat.icon}
              </span>
            </div>
          </div>
          {isLoading ? (
            <div className="mt-3 h-9 w-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          ) : (
            <p className="mt-3 font-mono text-[28px] font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
              {formatValue(data?.[stat.key] ?? 0, stat.isCurrency)}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
