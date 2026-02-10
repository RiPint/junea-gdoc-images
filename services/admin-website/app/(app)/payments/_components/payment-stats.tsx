'use client';

import { usePaymentsStats } from "@/hooks/use-payments";

const stats = [
  { key: "totalCompleted", label: "Total collecté", icon: "payments", color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/30", isCurrency: true },
  { key: "totalPending", label: "En attente", icon: "schedule", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30", isCurrency: true },
  { key: "potCount", label: "Nombre de cagnottes", icon: "volunteer_activism", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/30", isCurrency: false },
] as const;

function formatValue(value: number, isCurrency?: boolean) {
  if (isCurrency) {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
  }
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function PaymentStats() {
  const { data, isLoading } = usePaymentsStats();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <div
          key={stat.key}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.bg}`}>
              <span className={`material-symbols-outlined text-[20px] ${stat.color}`}>
                {stat.icon}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
              {isLoading ? (
                <div className="mt-1 h-7 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              ) : (
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {formatValue(data?.[stat.key] ?? 0, stat.isCurrency)}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
