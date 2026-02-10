"use client";

import Link from "next/link";
import { encodeId } from "@junea/database";

type Wedding = {
  id: number;
  name: string;
  wedding_date: string | null;
  created_at: string;
  guest_count: number;
  budget_total: number;
};

export function WeddingCards({ weddings }: { weddings: Wedding[] }) {
  if (weddings.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Aucun mariage trouv{"\u00e9"}
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {weddings.map((wedding) => (
        <WeddingCard key={wedding.id} wedding={wedding} />
      ))}
    </div>
  );
}

function WeddingCard({ wedding }: { wedding: Wedding }) {
  const weddingDate = wedding.wedding_date
    ? new Date(wedding.wedding_date).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date non d\u00e9finie";

  const budget = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(wedding.budget_total);

  return (
    <Link
      href={`/weddings/${encodeId(wedding.id)}` as `/weddings/${string}`}
      className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
    >
      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
        {wedding.name}
      </h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {weddingDate}
      </p>
      <div className="mt-3 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[18px]">group</span>
          {wedding.guest_count} invit{"\u00e9"}{wedding.guest_count !== 1 ? "s" : ""}
        </span>
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[18px]">payments</span>
          {budget}
        </span>
      </div>
    </Link>
  );
}
