import { Link } from "@/i18n/routing";

type Contribution = {
  name: string;
  message: string;
  amount: string;
};

const contributions: Contribution[] = [
  { name: "Sophie & Marc", message: '"Félicitations ! 🎉"', amount: "500€" },
  { name: "Famille Martin", message: '"Bonheur à vous deux"', amount: "250€" },
  { name: "Marie & Pierre", message: '"Pour votre lune de miel"', amount: "120€" },
];

function ContributionCard({ contribution }: { contribution: Contribution }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#E5DFD1] p-2">
      <div className="flex flex-1 flex-col">
        <span className="text-sm font-medium tracking-[-0.02em] text-black">
          {contribution.name}
        </span>
        <span className="text-sm tracking-[-0.02em] text-black/40">
          {contribution.message}
        </span>
      </div>
      <span className="text-2xl font-bold tracking-[-0.02em] text-neutral-700">
        {contribution.amount}
      </span>
    </div>
  );
}

export function CagnotteSection() {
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
            2 450€
          </span>
          <span className="text-[11px] tracking-[-0.02em] text-neutral-500">
            4 contributions
          </span>
        </div>
      </div>

      {/* Contributions List */}
      <div className="flex flex-col gap-2">
        {contributions.map((contribution) => (
          <ContributionCard key={contribution.name} contribution={contribution} />
        ))}
      </div>
    </div>
  );
}

