"use client";

import { useState, useCallback } from "react";
import { useUserDetail } from "@/hooks/use-users";
import { WeddingCards } from "../../_components/wedding-cards";
import Link from "next/link";

export function UserDetail({ id }: { id: string }) {
  const { data, isLoading, error } = useUserDetail(id);
  const [impersonating, setImpersonating] = useState(false);

  const handleImpersonate = useCallback(async () => {
    if (!data?.organizerId || impersonating) return;
    setImpersonating(true);
    try {
      const res = await fetch('/api/admin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ organizerId: data.organizerId }),
      });
      if (!res.ok) throw new Error('Failed to impersonate');
      const { url } = await res.json();
      window.open(url, '_blank');
    } catch (err) {
      console.error('Impersonation failed:', err);
    } finally {
      setImpersonating(false);
    }
  }, [data?.organizerId, impersonating]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12 text-sm text-slate-400">
        Chargement...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center p-12 text-sm text-red-500">
        Erreur lors du chargement de l&apos;utilisateur
      </div>
    );
  }

  const firstWedding = data.firstWedding
    ? new Date(data.firstWedding).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Inconnu";

  return (
    <div className="flex flex-col gap-8 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href={"/users" as const}
            className="flex items-center justify-center rounded-xl border border-slate-200/60 bg-white p-2 text-slate-400 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-700 dark:border-slate-800/60 dark:bg-slate-900 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            title="Retour aux utilisateurs"
          >
            <span className="material-symbols-outlined text-[18px]">
              arrow_back
            </span>
          </Link>
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-white">
              {data.email || "Utilisateur"}
            </h1>
            <p className="mt-0.5 font-mono text-[12px] text-slate-400 dark:text-slate-500">
              ID {data.organizerId}
            </p>
          </div>
        </div>
        <button
          onClick={handleImpersonate}
          disabled={impersonating}
          className="flex items-center gap-2 rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-[13px] font-medium text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800/60 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          title="Se connecter en tant que cet utilisateur"
        >
          <span className="material-symbols-outlined text-[18px]">
            supervised_user_circle
          </span>
          {impersonating ? 'Connexion...' : 'Impersonner'}
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <StatCard icon="mail" label="Email" value={data.email || "—"} />
        <StatCard icon="calendar_today" label="Inscrit depuis" value={firstWedding} />
      </div>

      <div>
        <h2 className="mb-4 text-[15px] font-semibold text-slate-900 dark:text-white">
          Mariages ({data.weddingCount})
        </h2>
        <WeddingCards weddings={data.weddings} />
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
        <span className="material-symbols-outlined text-[18px]">{icon}</span>
        <span className="text-[13px] font-medium">{label}</span>
      </div>
      <p className="mt-2 text-[17px] font-semibold text-slate-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}
