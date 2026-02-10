'use client';

type Guest = {
  id: number;
  name: string;
  attendance_status: string;
  created_at: string;
};

type BudgetItem = {
  id: number;
  title: string;
  estimated_amount: number | null;
  status: string;
  created_at: string;
};

const statusLabels: Record<string, string> = {
  rsvp_accepted: "Accept\u00e9",
  rsvp_declined: "D\u00e9clin\u00e9",
  rsvp_sent_sms: "SMS envoy\u00e9",
  rsvp_sent_email: "Email envoy\u00e9",
  created: "Cr\u00e9\u00e9",
  seen: "Vu",
  guest_cancelled: "Annul\u00e9",
};

const budgetStatusLabels: Record<string, string> = {
  pending: "En attente",
  to_pay: "\u00c0 payer",
  deposit_paid: "Acompte pay\u00e9",
  paid: "Pay\u00e9",
};

function statusColor(status: string) {
  switch (status) {
    case "rsvp_accepted": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    case "rsvp_declined": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    case "paid": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    default: return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400";
  }
}

function formatCurrency(value: number | null) {
  if (value == null) return "-";
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
}

export function GuestsList({ guests }: { guests: Guest[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        <span className="material-symbols-outlined text-[18px] text-blue-500">group</span>
        Derniers invit&eacute;s
      </h3>
      {guests.length === 0 ? (
        <p className="text-sm text-slate-400">Aucun invit&eacute;</p>
      ) : (
        <div className="space-y-2">
          {guests.map((g) => (
            <div key={g.id} className="flex items-center justify-between rounded-lg px-2 py-1.5">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{g.name}</span>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(g.attendance_status)}`}>
                {statusLabels[g.attendance_status] ?? g.attendance_status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BudgetItemsList({ items }: { items: BudgetItem[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        <span className="material-symbols-outlined text-[18px] text-green-500">receipt_long</span>
        Derniers postes budg&eacute;taires
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-400">Aucun poste</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg px-2 py-1.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                  {item.title}
                </p>
                <p className="text-xs text-slate-400">{formatCurrency(item.estimated_amount)}</p>
              </div>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(item.status)}`}>
                {budgetStatusLabels[item.status] ?? item.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
