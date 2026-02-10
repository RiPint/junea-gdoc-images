"use client";

import { UsersTable } from "./_components/users-table";

export default function UsersPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Utilisateurs
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Gestion des utilisateurs inscrits
        </p>
      </div>
      <UsersTable />
    </div>
  );
}
