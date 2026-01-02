type NextStep = {
  icon: "table" | "checklist" | "cake";
  title: string;
  subtitle: string;
  action: string;
};

const nextSteps: NextStep[] = [
  {
    icon: "table",
    title: "Créer mon plan de table",
    subtitle: "Recommandé maintenant • 5 min",
    action: "Créer",
  },
  {
    icon: "checklist",
    title: "Partager le planning du Jour J",
    subtitle: "aux témoins & proches",
    action: "Générer",
  },
  {
    icon: "cake",
    title: "Envoyer les restrictions alimentaires au traiteur",
    subtitle: "allergies/régimes",
    action: "Envoyer",
  },
  {
    icon: "cake",
    title: "Envoyer les restrictions alimentaires au traiteur",
    subtitle: "allergies/régimes",
    action: "Envoyer",
  },
  {
    icon: "cake",
    title: "Envoyer les restrictions alimentaires au traiteur",
    subtitle: "allergies/régimes",
    action: "Envoyer",
  },
];

function StepIcon({ icon }: { icon: NextStep["icon"] }) {
  // Using emoji representations for the 3D icons as placeholder
  const iconMap = {
    table: "🪑",
    checklist: "📋",
    cake: "🎂",
  };

  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cream-100 text-xl">
      {iconMap[icon]}
    </div>
  );
}

function NextStepCard({ step }: { step: NextStep }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#E5DFD1] p-2">
      <StepIcon icon={step.icon} />
      <div className="flex flex-1 flex-col">
        <span className="text-sm font-medium tracking-[-0.02em] text-black">
          {step.title}
        </span>
        <span className="text-sm tracking-[-0.02em] text-black/40">
          {step.subtitle}
        </span>
      </div>
      <button className="flex items-center gap-0.5 px-3 py-4 text-xs tracking-[-0.02em] text-neutral-400">
        {step.action}
        <span className="material-symbols-outlined -rotate-90 text-xs text-neutral-400">
          keyboard_arrow_down
        </span>
      </button>
    </div>
  );
}

export function NextStepsSection() {
  return (
    <div className="flex h-full w-full flex-col gap-2.5 rounded-2xl bg-cream-50 p-5">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h4 className="text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-700">
          Prochaines étapes
        </h4>
        <p className="text-xs tracking-[-0.02em] text-black">
          Dernières mises à jour
        </p>
      </div>

      {/* Steps List */}
      <div className="flex flex-col gap-2">
        {nextSteps.map((step, index) => (
          <NextStepCard key={`${step.title}-${index}`} step={step} />
        ))}
      </div>
    </div>
  );
}

