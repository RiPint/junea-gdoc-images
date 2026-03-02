"use client";

const guestStatusLabels: Record<string, string> = {
  rsvp_accepted: "Accept\u00e9", rsvp_declined: "D\u00e9clin\u00e9",
  rsvp_sent_sms: "SMS envoy\u00e9", rsvp_sent_email: "Email envoy\u00e9",
  created: "Cr\u00e9\u00e9", seen: "Vu", guest_cancelled: "Annul\u00e9",
};

const budgetStatusLabels: Record<string, string> = {
  pending: "En attente", to_pay: "\u00c0 payer",
  deposit_paid: "Acompte pay\u00e9", paid: "Pay\u00e9",
};

function statusDot(status: string) {
  switch (status) {
    case "rsvp_accepted": case "paid": return "bg-emerald-500";
    case "rsvp_declined": case "guest_cancelled": return "bg-red-400";
    default: return "bg-slate-400";
  }
}

function formatCurrency(value: number | null) {
  if (value == null) return "\u2014";
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }).format(value);
}

export function GuestsList({ guests }: { guests: Array<{ id: number; name: string; attendance_status: string }> }) {
  return (
    <div className="card-surface p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-[18px] text-blue-500">group</span>
        <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">Derniers invit&eacute;s</h3>
      </div>
      {guests.length === 0 ? (
        <p className="py-3 text-center text-[13px] text-slate-400">Aucun invit&eacute;</p>
      ) : (
        <div className="space-y-1">
          {guests.map((g) => (
            <div key={g.id} className="flex items-center justify-between rounded-lg px-3 py-2">
              <span className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{g.name}</span>
              <div className="flex items-center gap-1.5">
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${statusDot(g.attendance_status)}`} />
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {guestStatusLabels[g.attendance_status] ?? g.attendance_status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BudgetItemsList({ items }: { items: Array<{ id: number; title: string; estimated_amount: number | null; status: string }> }) {
  return (
    <div className="card-surface p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-[18px] text-emerald-500">receipt_long</span>
        <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">Derniers postes budg&eacute;taires</h3>
      </div>
      {items.length === 0 ? (
        <p className="py-3 text-center text-[13px] text-slate-400">Aucun poste</p>
      ) : (
        <div className="space-y-1">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-slate-700 dark:text-slate-300">{item.title}</p>
              </div>
              <div className="ml-3 flex items-center gap-3">
                <span className="font-mono text-[12px] tabular-nums text-slate-400">
                  {formatCurrency(item.estimated_amount)}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className={`inline-block h-1.5 w-1.5 rounded-full ${statusDot(item.status)}`} />
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {budgetStatusLabels[item.status] ?? item.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
