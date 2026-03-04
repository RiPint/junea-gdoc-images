import Link from "next/link";

const legalPageTypes = [
  { slug: "mentions_legales", label: "Mentions légales", icon: "info" },
  { slug: "cgu", label: "CGU", icon: "description" },
  { slug: "cgv", label: "CGV", icon: "receipt_long" },
  { slug: "privacy_policy", label: "Politique de confidentialité", icon: "shield" },
] as const;

export default function LegalPagesPage() {
  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
          Pages légales
        </h1>
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
          Gestion des pages légales du site
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {legalPageTypes.map((page) => (
          <Link
            key={page.slug}
            href={`/legal-pages/${page.slug}`}
            className="card-surface flex flex-col items-center gap-3 p-6 transition-shadow hover:shadow-md"
          >
            <span className="material-symbols-outlined text-[32px] text-slate-400 dark:text-slate-500">
              {page.icon}
            </span>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {page.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
