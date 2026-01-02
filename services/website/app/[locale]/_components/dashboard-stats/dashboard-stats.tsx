type StatCardProps = {
  icon: string;
  label: string;
  value: string | number;
  change?: number;
  variant?: "default" | "gradient";
};

function StatCard({
  icon,
  label,
  value,
  change,
  variant = "default",
}: StatCardProps) {
  const hasPositiveChange = change && change > 0;

  return (
    <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-100">
      {variant === "gradient" && (
        <>
          <div className="absolute -left-[76px] top-[84px] h-[135px] w-[135px] rounded-full bg-[#FF450D] opacity-50 blur-[56px]" />
          <div className="absolute -top-[54px] left-[80px] h-[109px] w-[174px] rounded-full bg-[#FFCE60] opacity-60 blur-[54px]" />
        </>
      )}

      <div className="relative flex flex-col gap-2.5 p-4">
        {/* Top row - Icon and menu */}
        <div className="flex items-center justify-between">
          <span className="material-symbols-outlined text-xl text-neutral-700">
            {icon}
          </span>
          <button
            className="flex h-6 w-6 items-center justify-center"
            title="More options"
          >
            <span className="material-symbols-outlined text-base text-neutral-700">
              more_horiz
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
            {label}
          </span>

          <div className="flex items-center justify-between gap-1">
            <span className="text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-700">
              {value}
            </span>

            {hasPositiveChange && (
              <span className="flex items-center gap-0.5 rounded-full bg-[#DDFFCB] px-1.5 py-0.5">
                <span className="material-symbols-outlined text-sm text-[#48782E]">
                  arrow_upward
                </span>
                <span className="text-[11px] font-medium tracking-[-0.02em] text-[#48782E]">
                  {change}%
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardStats() {
  return (
    <div className="flex gap-4">
      <StatCard
        icon="group"
        label="Invités total"
        value={142}
        change={100}
        variant="gradient"
      />
      <StatCard
        icon="payments"
        label="Budget engagé"
        value="18 456 €"
        change={100}
      />
      <StatCard
        icon="handshake"
        label="Prestataires bloqués"
        value={3}
        change={100}
      />
    </div>
  );
}

