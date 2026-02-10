"use client";

import { Link } from "@/i18n/routing";

type CagnotteStats = {
  totalAmount: number;
  count: number;
  percentOfGoal: number;
};

type ContributionDisplay = {
  id: string;
  contributorName: string;
  message: string | null;
  amount: number;
};

export type CagnotteSectionProps = {
  stats: CagnotteStats | null;
  contributions: ContributionDisplay[];
};

function ContributionCard({ contribution }: { contribution: ContributionDisplay }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#E5DFD1] p-2">
      <div className="flex flex-1 flex-col">
        <span className="text-sm font-medium tracking-[-0.02em] text-black">
          {contribution.contributorName}
        </span>
        {contribution.message && (
          <span className="text-sm tracking-[-0.02em] text-black/40">
            &quot;{contribution.message}&quot;
          </span>
        )}
      </div>
      <span className="text-2xl font-bold tracking-[-0.02em] text-neutral-700">
        {contribution.amount.toLocaleString("fr-FR")}€
      </span>
    </div>
  );
}

export function CagnotteSection({ stats, contributions }: CagnotteSectionProps) {
  const hasData = stats && stats.count > 0;
  const recentContributions = contributions.slice(0, 3);

  return (
    <div className="flex h-full w-full flex-col gap-2.5 rounded-2xl bg-cream-50 p-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <h4 className="text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-700">
            Cagnotte
          </h4>
          <p className="text-xs tracking-[-0.02em] text-black">
            Contributions des invités
          </p>
        </div>
        <Link
          href="/cagnotte"
          className="flex items-center gap-0.5 rounded-2xl px-3 py-4 text-xs tracking-[-0.02em] text-neutral-400"
        >
          Gérer ma cagnotte
          <span className="material-symbols-outlined -rotate-90 text-xs text-neutral-400">
            keyboard_arrow_down
          </span>
        </Link>
      </div>

      {/* Total Card */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-100 py-4">
        {/* Gradient blurs */}
        <div className="absolute -top-[7px] left-[205px] h-[109px] w-[174px] rounded-full bg-[#FFCE60] opacity-60 blur-[54px]" />
        <div className="absolute -top-[55px] left-[97px] h-[109px] w-[174px] rounded-full bg-[#F5B261] opacity-60 blur-[54px]" />

        <div className="relative flex flex-col items-center">
          <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
            Total collecté
          </span>
          <span className="text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-700">
            {hasData ? `${stats.totalAmount.toLocaleString("fr-FR")}€` : "0€"}
          </span>
          <span className="text-[11px] tracking-[-0.02em] text-neutral-500">
            {hasData ? `${stats.count} contributions` : "Aucune contribution"}
          </span>
        </div>
      </div>

      {/* Contributions List or Empty State */}
      {hasData ? (
        <div className="flex flex-col gap-2">
          {recentContributions.map((c) => (
            <ContributionCard key={c.id} contribution={c} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center py-4 text-center">
          <span className="material-symbols-outlined text-[32px] text-neutral-300 mb-2">
            account_balance_wallet
          </span>
          <p className="text-xs text-neutral-400">Aucune contribution pour le moment</p>
          <Link
            href="/cagnotte"
            className="mt-2 text-xs font-medium text-[#FF696C] hover:underline"
          >
            Créer ma cagnotte
          </Link>
        </div>
      )}
    </div>
  );
}
