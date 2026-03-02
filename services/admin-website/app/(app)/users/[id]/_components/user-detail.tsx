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
      <div className="flex items-center justify-center p-12 text-slate-500 dark:text-slate-400">
        Chargement...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center p-12 text-red-500">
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
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={"/users" as const}
            className="flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            title="Retour aux utilisateurs"
          >
            <span className="material-symbols-outlined text-[20px]">
              arrow_back
            </span>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Utilisateur
            </h1>
            <p className="mt-0.5 font-mono text-sm text-slate-500 dark:text-slate-400">
              {data.organizerId}
            </p>
          </div>
        </div>
        <button
          onClick={handleImpersonate}
          disabled={impersonating}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          title="Se connecter en tant que cet utilisateur"
        >
          <span className="material-symbols-outlined text-[18px]">
            supervised_user_circle
          </span>
          {impersonating ? 'Connexion...' : 'Impersonner'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="badge" label="ID Utilisateur" value={data.organizerId.slice(0, 8) + "..."} />
        <StatCard icon="favorite" label="Mariages" value={String(data.weddingCount)} />
        <StatCard icon="calendar_today" label="Inscrit depuis" value={firstWedding} />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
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
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
        <span className="text-sm">{label}</span>
      </div>
      <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}
