"use client";

import { useUsersList } from "@/hooks/use-users";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function UsersTable() {
  const { data, isLoading, error } = useUsersList();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const users = data?.users ?? [];
  const filtered = search
    ? users.filter((u) =>
        u.organizer_id.toLowerCase().includes(search.toLowerCase())
      )
    : users;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-slate-500 dark:text-slate-400">
        Chargement...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12 text-red-500">
        Erreur lors du chargement des utilisateurs
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-slate-400">
          search
        </span>
        <input
          type="text"
          placeholder="Rechercher par ID utilisateur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-600"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="px-5 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
                ID Utilisateur
              </th>
              <th className="px-5 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
                Mariages
              </th>
              <th className="px-5 py-3 text-left text-sm font-medium text-slate-500 dark:text-slate-400">
                Inscrit depuis
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400"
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

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {filtered.length} utilisateur{filtered.length !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

function UserRow({
  user,
  onClick,
}: {
  user: { organizer_id: string; wedding_count: number; first_wedding: string };
  onClick: () => void;
}) {
  const displayId = user.organizer_id.slice(0, 8) + "...";
  const date = new Date(user.first_wedding).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <tr
      onClick={onClick}
      className="cursor-pointer border-b border-slate-100 last:border-0 hover:bg-slate-50 dark:border-slate-800/50 dark:hover:bg-slate-800/50"
    >
      <td className="px-5 py-3 text-sm font-mono text-slate-900 dark:text-slate-100">
        {displayId}
      </td>
      <td className="px-5 py-3 text-sm text-slate-900 dark:text-slate-100">
        {user.wedding_count}
      </td>
      <td className="px-5 py-3 text-sm text-slate-500 dark:text-slate-400">
        {date}
      </td>
    </tr>
  );
}
