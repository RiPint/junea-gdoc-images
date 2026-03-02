'use client';

import { useMemo, useState } from "react";
import { useWeddingsList } from "@/hooks/use-weddings";
import { WeddingsTable } from "./_components/weddings-table";

export default function WeddingsPage() {
  const { data, isLoading } = useWeddingsList();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((w) => w.name.toLowerCase().includes(q));
  }, [data, search]);

  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
          Mariages
        </h1>
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
          Gestion de tous les mariages de la plateforme
        </p>
      </div>

      <div className="relative max-w-sm">
        <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">
          search
        </span>
        <input
          type="text"
          placeholder="Rechercher un mariage..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200/60 bg-white py-2.5 pl-10 pr-4 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-100 dark:border-slate-800/60 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-700 dark:focus:ring-slate-800/50"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : (
        <WeddingsTable weddings={filtered} />
      )}
    </div>
  );
}
