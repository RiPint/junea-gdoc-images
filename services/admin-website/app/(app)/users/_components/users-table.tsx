"use client";

import { useUsersList } from "@/hooks/use-users";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function UsersTable() {
  const { data, isLoading, error } = useUsersList();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const users = data?.users ?? [];
  const query = search.toLowerCase();
  const filtered = query
    ? users.filter(
        (u) =>
          u.organizer_id.toLowerCase().includes(query) ||
          (u.email && u.email.toLowerCase().includes(query))
      )
    : users;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-slate-400">
        Chargement...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-red-500">
        Erreur lors du chargement des utilisateurs
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">
          search
        </span>
        <input
          type="text"
          placeholder="Rechercher par email ou ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200/60 bg-white py-2.5 pl-10 pr-4 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-100 dark:border-slate-800/60 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-700 dark:focus:ring-slate-800/50"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800/60">
              <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Email
              </th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Inscrit depuis
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={2}
                  className="px-5 py-10 text-center text-[13px] text-slate-400"
                >
                  Aucun utilisateur trouv{"\u00e9"}
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <UserRow
                  key={user.organizer_id}
                  user={user}
                  onClick={() => router.push(`/users/${user.organizer_id}` as `/users/${string}`)}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[12px] font-medium text-slate-400 dark:text-slate-500">
        {filtered.length} utilisateur{filtered.length !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

function UserRow({
  user,
  onClick,
}: {
  user: { organizer_id: string; email: string | null; first_wedding: string };
  onClick: () => void;
}) {
  const date = new Date(user.first_wedding).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <tr
      onClick={onClick}
      className="cursor-pointer border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/80 dark:border-slate-800/30 dark:hover:bg-slate-800/40"
    >
      <td className="px-5 py-3.5">
        <div className="text-[13px] font-medium text-slate-900 dark:text-slate-100">
          {user.email || "—"}
        </div>
        <div className="mt-0.5 font-mono text-[11px] text-slate-400 dark:text-slate-500">
          ID {user.organizer_id}
        </div>
      </td>
      <td className="px-5 py-3.5 text-[13px] text-slate-500 dark:text-slate-400">
        {date}
      </td>
    </tr>
  );
}
