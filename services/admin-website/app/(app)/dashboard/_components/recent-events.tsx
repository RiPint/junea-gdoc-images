'use client';

import { useAdminRecent } from "@/hooks/use-admin-recent";
import Link from "next/link";

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}j`;
}

const statusConfig: Record<string, { label: string; dot: string }> = {
  rsvp_accepted: { label: "Accepté", dot: "bg-emerald-500" },
  rsvp_declined: { label: "Décliné", dot: "bg-red-400" },
  rsvp_sent_sms: { label: "SMS envoyé", dot: "bg-blue-400" },
  rsvp_sent_email: { label: "Email envoyé", dot: "bg-blue-400" },
  seen: { label: "Vu", dot: "bg-slate-400" },
  created: { label: "Créé", dot: "bg-emerald-500" },
  guest_cancelled: { label: "Annulé", dot: "bg-red-400" },
  admin_cancelled: { label: "Annulé", dot: "bg-red-400" },
};

function Skeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="card-surface p-5">
          <div className="mb-4 h-4 w-36 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          <div className="space-y-3">
            {[0, 1, 2].map((j) => (
              <div key={j} className="h-11 animate-pulse rounded-lg bg-slate-50 dark:bg-slate-800/50" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function RecentEvents() {
  const { data, isLoading } = useAdminRecent();

  if (isLoading) return <Skeleton />;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Weddings */}
      <div className="card-surface p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-rose-500">favorite</span>
          <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Derniers mariages
          </h3>
        </div>
        <div className="space-y-1">
          {data?.weddings.length === 0 && (
            <p className="py-3 text-center text-[13px] text-slate-400">Aucun mariage</p>
          )}
          {data?.weddings.map((w) => (
            <Link
              key={w.id}
              href={w.organizer_id ? (`/users/${w.organizer_id}` as `/users/${string}`) : "#"}
              className="group flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <span className="text-[13px] font-medium text-slate-700 transition-colors group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white">
                {w.name}
              </span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                {timeAgo(w.created_at)}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Contributions */}
      <div className="card-surface p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-amber-500">payments</span>
          <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Dernières contributions
          </h3>
        </div>
        <div className="space-y-1">
          {data?.contributions.length === 0 && (
            <p className="py-3 text-center text-[13px] text-slate-400">Aucune contribution</p>
          )}
          {data?.contributions.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-lg px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  {c.contributor_name}
                </p>
                <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                  {c.wedding_name}
                </p>
              </div>
              <div className="ml-3 text-right">
                <p className="font-mono text-[13px] font-semibold tabular-nums text-slate-900 dark:text-white">
                  {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }).format(c.amount)}
                </p>
                <p className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                  {timeAgo(c.created_at)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RSVPs */}
      <div className="card-surface p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-blue-500">send</span>
          <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Derniers RSVP
          </h3>
        </div>
        <div className="space-y-1">
          {data?.rsvps.length === 0 && (
            <p className="py-3 text-center text-[13px] text-slate-400">Aucun RSVP</p>
          )}
          {data?.rsvps.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-lg px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  {r.guest_name}
                </p>
                <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                  {r.wedding_name}
                </p>
              </div>
              <div className="ml-3 flex items-center gap-1.5">
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${statusConfig[r.event_type]?.dot ?? "bg-slate-300"}`} />
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {statusConfig[r.event_type]?.label ?? r.event_type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
