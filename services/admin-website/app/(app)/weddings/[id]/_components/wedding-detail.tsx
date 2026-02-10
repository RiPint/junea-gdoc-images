"use client";

import Link from "next/link";
import { useWeddingDetail } from "@/hooks/use-weddings";
import { WeddingStats } from "./wedding-stats";
import { GuestsList, BudgetItemsList } from "./wedding-lists";
import { WeddingActions } from "./wedding-actions";

function formatDate(dateStr: string | null) {
  if (!dateStr) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateStr));
}

export function WeddingDetail({ id }: { id: string }) {
  const { data, isLoading } = useWeddingDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-12">
        <span className="material-symbols-outlined text-[48px] text-slate-300">error</span>
        <p className="text-slate-500">Mariage introuvable</p>
        <Link href={"/weddings" as const} className="text-sm text-blue-600 hover:underline">
          Retour aux mariages
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={"/weddings" as const}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            title="Retour"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {data.name}
              </h1>
              {data.status === "suspended" && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                  Suspendu
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
              {data.wedding_date && (
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                  {formatDate(data.wedding_date)}
                </span>
              )}
              {data.location && (
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">location_on</span>
                  {data.location}
                </span>
              )}
            </div>
          </div>
        </div>
        <WeddingActions id={id} status={data.status} organizerId={data.organizer_id} />
      </div>

      <WeddingStats guests={data.guests} budget={data.budget} pot={data.pot} />

      <div className="grid gap-4 lg:grid-cols-2">
        <GuestsList guests={data.recentGuests} />
        <BudgetItemsList items={data.recentBudgetItems} />
      </div>
    </div>
  );
}
