'use client';

type Stats = {
  guests: { total: number; byStatus: Record<string, number> };
  budget: { estimated: number; paid: number; remaining: number; itemsCount: number };
  pot: { total_contributed: number; contributions_count: number; goal: number } | null;
};

const statusLabels: Record<string, string> = {
  rsvp_accepted: "Accept\u00e9s",
  rsvp_declined: "D\u00e9clin\u00e9s",
  rsvp_sent_sms: "SMS envoy\u00e9",
  rsvp_sent_email: "Email envoy\u00e9",
  created: "Cr\u00e9\u00e9s",
  seen: "Vus",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
}

function StatCard({
  icon,
  iconColor,
  iconBg,
  label,
  value,
  sub,
}: {
  icon: string;
  iconColor: string;
  iconBg: string;
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
          <span className={`material-symbols-outlined text-[20px] ${iconColor}`}>{icon}</span>
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
          {sub && <p className="text-xs text-slate-400">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

export function WeddingStats({ guests, budget, pot }: Stats) {
  const accepted = guests.byStatus["rsvp_accepted"] ?? 0;
  const declined = guests.byStatus["rsvp_declined"] ?? 0;

  const guestSub = Object.entries(guests.byStatus)
    .map(([status, count]) => `${statusLabels[status] ?? status}: ${count}`)
    .join(", ");

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon="group"
        iconColor="text-blue-600 dark:text-blue-400"
        iconBg="bg-blue-50 dark:bg-blue-950/30"
        label="Invit\u00e9s"
        value={guests.total}
        sub={`${accepted} accept\u00e9s, ${declined} d\u00e9clin\u00e9s`}
      />
      <StatCard
        icon="account_balance_wallet"
        iconColor="text-green-600 dark:text-green-400"
        iconBg="bg-green-50 dark:bg-green-950/30"
        label="Budget estim\u00e9"
        value={formatCurrency(budget.estimated)}
        sub={`${budget.itemsCount} postes`}
      />
      <StatCard
        icon="payments"
        iconColor="text-amber-600 dark:text-amber-400"
        iconBg="bg-amber-50 dark:bg-amber-950/30"
        label="Pay\u00e9"
        value={formatCurrency(budget.paid)}
        sub={`Reste: ${formatCurrency(budget.remaining)}`}
      />
      <StatCard
        icon="volunteer_activism"
        iconColor="text-pink-600 dark:text-pink-400"
        iconBg="bg-pink-50 dark:bg-pink-950/30"
        label="Contributions"
        value={pot ? formatCurrency(pot.total_contributed) : "-"}
        sub={pot ? `${pot.contributions_count} contributions / objectif ${formatCurrency(pot.goal)}` : "Pas de cagnotte"}
      />
    </div>
  );
}
