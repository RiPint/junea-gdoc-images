'use client';

import { useAdminRecent } from "@/hooks/use-admin-recent";
import { encodeId } from "@junea/database";
import Link from "next/link";

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `il y a ${days}j`;
}

const statusLabels: Record<string, string> = {
  rsvp_accepted: "Accepté",
  rsvp_declined: "Décliné",
  rsvp_sent_sms: "SMS envoyé",
  rsvp_sent_email: "Email envoyé",
  seen: "Vu",
  created: "Créé",
  guest_cancelled: "Annulé (invité)",
  admin_cancelled: "Annulé (admin)",
};

export function RecentEvents() {
  const { data, isLoading } = useAdminRecent();

  if (isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="space-y-3">
              {[0, 1, 2].map((j) => (
                <div key={j} className="h-12 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Recent Weddings */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <span className="material-symbols-outlined text-[18px] text-pink-500">favorite</span>
          Derniers mariages
        </h3>
        <div className="space-y-2">
          {data?.weddings.length === 0 && (
            <p className="text-sm text-slate-400">Aucun mariage</p>
          )}
          {data?.weddings.map((w) => (
            <Link
              key={w.id}
              href={`/weddings/${encodeId(w.id)}` as `/weddings/${string}`}
              className="flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {w.name}
              </span>
              <span className="text-xs text-slate-400">{timeAgo(w.created_at)}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Contributions */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <span className="material-symbols-outlined text-[18px] text-amber-500">payments</span>
          Dernières contributions
        </h3>
        <div className="space-y-2">
          {data?.contributions.length === 0 && (
            <p className="text-sm text-slate-400">Aucune contribution</p>
          )}
          {data?.contributions.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-lg px-2 py-1.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                  {c.contributor_name}
                </p>
                <p className="truncate text-xs text-slate-400">{c.wedding_name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(c.amount)}
                </p>
                <p className="text-xs text-slate-400">{timeAgo(c.created_at)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent RSVPs */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <span className="material-symbols-outlined text-[18px] text-blue-500">send</span>
          Derniers RSVP
        </h3>
        <div className="space-y-2">
          {data?.rsvps.length === 0 && (
            <p className="text-sm text-slate-400">Aucun RSVP</p>
          )}
          {data?.rsvps.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-lg px-2 py-1.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                  {r.guest_name}
                </p>
                <p className="truncate text-xs text-slate-400">{r.wedding_name}</p>
              </div>
              <div className="text-right">
                <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {statusLabels[r.event_type] ?? r.event_type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
