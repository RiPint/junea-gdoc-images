"use client";

import { useState, useCallback } from "react";
import { useUserDetail } from "@/hooks/use-users";
import { useWeddingDetail } from "@/hooks/use-weddings";
import { WeddingStats } from "./wedding-stats";
import { GuestsList, BudgetItemsList } from "./wedding-lists";
import { WeddingActions } from "./wedding-actions";
import Link from "next/link";

export function UserDetail({ id }: { id: string }) {
  const { data, isLoading, error } = useUserDetail(id);
  const [impersonating, setImpersonating] = useState(false);

  const wedding = data?.weddings[0] ?? null;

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

  return (
    <div className="flex flex-col gap-8 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href={"/users" as const}
            className="flex items-center justify-center rounded-xl border border-slate-200/60 bg-white p-2 text-slate-400 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-700 dark:border-slate-800/60 dark:bg-slate-900 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            title="Retour aux utilisateurs"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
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
          <span className="material-symbols-outlined text-[18px]">supervised_user_circle</span>
          {impersonating ? 'Connexion...' : 'Impersonner'}
        </button>
      </div>

      {/* Wedding detail */}
      {wedding ? (
        <WeddingSection weddingId={wedding.id} organizerId={data.organizerId} />
      ) : (
        <div className="card-surface p-10 text-center">
          <span className="material-symbols-outlined mb-2 text-[36px] text-slate-300 dark:text-slate-600">favorite</span>
          <p className="text-[13px] text-slate-400">Aucun mariage</p>
        </div>
      )}
    </div>
  );
}

function WeddingSection({ weddingId, organizerId }: { weddingId: string; organizerId: string }) {
  const { data, isLoading } = useWeddingDetail(weddingId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card-surface h-24 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const weddingDate = data.wedding_date
    ? new Date(data.wedding_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-semibold text-slate-900 dark:text-white">{data.name}</h2>
            {data.status === "suspended" && (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                Suspendu
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-4 text-[13px] text-slate-400 dark:text-slate-500">
            {weddingDate && (
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">calendar_today</span>
                {weddingDate}
              </span>
            )}
            {data.location && (
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">location_on</span>
                {data.location}
              </span>
            )}
          </div>
        </div>
        <WeddingActions weddingId={weddingId} status={data.status} organizerId={organizerId} />
      </div>

      <WeddingStats guests={data.guests} budget={data.budget} pot={data.pot} />

      <div className="grid gap-5 lg:grid-cols-2">
        <GuestsList guests={data.recentGuests} />
        <BudgetItemsList items={data.recentBudgetItems} />
      </div>
    </>
  );
}
