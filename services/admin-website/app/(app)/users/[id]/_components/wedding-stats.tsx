"use client";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }).format(value);
}

export function WeddingStats({ guests, budget, pot }: {
  guests: { total: number; byStatus: Record<string, number> };
  budget: { estimated: number; paid: number; remaining: number; itemsCount: number };
  pot: { total_contributed: number; contributions_count: number; goal: number } | null;
}) {
  const accepted = guests.byStatus["rsvp_accepted"] ?? 0;
  const declined = guests.byStatus["rsvp_declined"] ?? 0;

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <MiniStat
        icon="group" iconColor="text-blue-500" iconBg="bg-blue-50 dark:bg-blue-950/40"
        label="Invit\u00e9s" value={String(guests.total)}
        sub={`${accepted} accept\u00e9s, ${declined} d\u00e9clin\u00e9s`}
      />
      <MiniStat
        icon="account_balance_wallet" iconColor="text-emerald-500" iconBg="bg-emerald-50 dark:bg-emerald-950/40"
        label="Budget estim\u00e9" value={formatCurrency(budget.estimated)}
        sub={`${budget.itemsCount} postes`}
      />
      <MiniStat
        icon="payments" iconColor="text-amber-500" iconBg="bg-amber-50 dark:bg-amber-950/40"
        label="Pay\u00e9" value={formatCurrency(budget.paid)}
        sub={`Reste: ${formatCurrency(budget.remaining)}`}
      />
      <MiniStat
        icon="volunteer_activism" iconColor="text-rose-500" iconBg="bg-rose-50 dark:bg-rose-950/40"
        label="Contributions" value={pot ? formatCurrency(pot.total_contributed) : "\u2014"}
        sub={pot ? `${pot.contributions_count} contributions` : "Pas de cagnotte"}
      />
    </div>
  );
}

function MiniStat({ icon, iconColor, iconBg, label, value, sub }: {
  icon: string; iconColor: string; iconBg: string;
  label: string; value: string; sub?: string;
}) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          <span className={`material-symbols-outlined text-[18px] ${iconColor}`}>{icon}</span>
        </div>
      </div>
      <p className="mt-3 font-mono text-[22px] font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
        {value}
      </p>
      {sub && <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">{sub}</p>}
    </div>
  );
}
