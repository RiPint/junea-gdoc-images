import { repositories, schema } from "@junea/database";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-12 px-6 py-20">
      <section className="space-y-6 text-balance">
        <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-600">
          Junea Platform
        </span>
        <div className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Your product, one monorepo.</h1>
          <p className="text-lg text-slate-600">
            Junea ships with modern tooling from day one: Next.js 16, React 19, Tailwind CSS v4, SST, and a shared
            Drizzle ORM layer. Build fast with consistent foundations.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm text-slate-500">
          <span className="rounded-full border border-slate-200 px-4 py-2">Monorepo-ready</span>
          <span className="rounded-full border border-slate-200 px-4 py-2">Type-safe database</span>
          <span className="rounded-full border border-slate-200 px-4 py-2">Shared UI + infra</span>
        </div>
      </section>

      <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <header className="space-y-2">
          <h2 className="text-2xl font-semibold text-slate-900">Shared database primitives</h2>
          <p className="text-sm text-slate-500">
            Import the same table definitions, repositories, and migrations from <code>@junea/database</code> across any
            service without duplication.
          </p>
        </header>
      </section>
    </main>
  );
}
