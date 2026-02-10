'use client';

import Link from "next/link";
import { encodeId } from "@junea/database";

type WeddingRow = {
  id: number;
  name: string;
  wedding_date: string | null;
  location: string | null;
  guest_count: number;
  budget_total: number;
  created_at: string;
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateStr));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function WeddingsTable({ weddings }: { weddings: WeddingRow[] }) {
  if (weddings.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <span className="material-symbols-outlined mb-2 text-[40px] text-slate-300 dark:text-slate-600">
          favorite
        </span>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Aucun mariage trouv&eacute;
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800">
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
              Nom
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
              Date
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
              Lieu
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
              Invit&eacute;s
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
              Budget
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
              Date de cr&eacute;ation
            </th>
          </tr>
        </thead>
        <tbody>
          {weddings.map((wedding) => (
            <tr
              key={wedding.id}
              className="border-b border-slate-100 last:border-0 dark:border-slate-800/50"
            >
              <td className="px-4 py-3">
                <Link
                  href={`/weddings/${encodeId(wedding.id)}` as `/weddings/${string}`}
                  className="text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                >
                  {wedding.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                {formatDate(wedding.wedding_date)}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                {wedding.location || "-"}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                {wedding.guest_count}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                {formatCurrency(wedding.budget_total)}
              </td>
              <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                {formatDate(wedding.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
