"use client";

import Link from "next/link";

type Wedding = {
  id: string;
  name: string;
  wedding_date: string | null;
  created_at: string;
  guest_count: number;
  budget_total: number;
};

export function WeddingCards({ weddings }: { weddings: Wedding[] }) {
  if (weddings.length === 0) {
    return (
      <p className="py-10 text-center text-[13px] text-slate-400">
        Aucun mariage trouv{"\u00e9"}
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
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
    minimumFractionDigits: 0,
  }).format(wedding.budget_total);

  return (
    <Link
      href={`/weddings/${wedding.id}` as `/weddings/${string}`}
      className="card-surface p-5 transition-all hover:shadow-md dark:hover:border-slate-700"
    >
      <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white">
        {wedding.name}
      </h3>
      <p className="mt-1 text-[13px] text-slate-400 dark:text-slate-500">
        {weddingDate}
      </p>
      <div className="mt-4 flex items-center gap-4 text-[13px] text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">group</span>
          {wedding.guest_count} invit{"\u00e9"}{wedding.guest_count !== 1 ? "s" : ""}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">payments</span>
          <span className="font-mono tabular-nums">{budget}</span>
        </span>
      </div>
    </Link>
  );
}
