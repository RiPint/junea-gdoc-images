import { Suspense } from "react";
import { AuthControls } from '@/components/auth-controls/auth-controls';

export default function AdminHomePage() {
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-16">
      <div className="flex items-center justify-end">
        <Suspense fallback={<div className="h-10 w-24 animate-pulse rounded-lg bg-slate-700" />}>
          <AuthControls />
        </Suspense>
      </div>
      <section className="space-y-3 rounded-2xl border border-slate-800/60 bg-slate-900/30 p-8">
        <h1 className="text-3xl font-semibold text-slate-50">Junea Admin Dashboard</h1>
        <p className="text-sm text-slate-400">
          Manage platform data with fully shared Drizzle schema definitions and repository helpers. The admin experience
          uses the same data model as the public site, all sourced from <code>@junea/database</code>.
        </p>
      </section>
    </main>
  );
}
