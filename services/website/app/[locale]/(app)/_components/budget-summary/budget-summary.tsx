"use client";

import { useLocale } from "next-intl";
import { useBudgetSummary } from "@/hooks/use-budget";
import { formatCurrency } from "@/lib/format";

type ExpenseCategory = {
  label: string;
  subtitle: string;
  value: number;
  color: string;
  icon: string;
};

const GAP_ANGLE = 4; // Gap between segments in degrees

function DonutChart({ data }: { data: ExpenseCategory[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r="45"
          fill="none"
          stroke="#E5DFD1"
          strokeWidth="20"
        />
      </svg>
    );
  }

  const segmentCount = data.filter((item) => item.value > 0).length;
  const totalGap = GAP_ANGLE * segmentCount;
  const availableAngle = 360 - totalGap;

  const segments = data.reduce<Array<ExpenseCategory & { startAngle: number; endAngle: number; percentage: number }>>((acc, item, index) => {
    const angle = (item.value / total) * availableAngle;
    const startAngle = index === 0 ? -90 : acc[index - 1].endAngle + GAP_ANGLE;
    const endAngle = startAngle + angle;
    const percentage = Math.round((item.value / total) * 1000) / 10;

    return [...acc, { ...item, startAngle, endAngle, percentage }];
  }, []);

  function polarToCartesian(
    cx: number,
    cy: number,
    r: number,
    angle: number
  ): { x: number; y: number } {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function describeArc(
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number
  ): string {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  }

  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      {segments.map((segment, index) => (
        <path
          key={index}
          d={describeArc(60, 60, 45, segment.startAngle, segment.endAngle)}
          fill="none"
          stroke={segment.color}
          strokeWidth="20"
          strokeLinecap="butt"
        />
      ))}
    </svg>
  );
}

function LegendItem({
  item,
  total,
}: {
  item: ExpenseCategory;
  total: number;
}) {
  const percentage = total > 0 ? Math.round((item.value / total) * 1000) / 10 : 0;

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 rounded-lg px-1 py-0.5">
        <div
          className="h-4 w-4 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
          {item.label}
        </span>
      </div>
      <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
        {percentage}%
      </span>
    </div>
  );
}

function ExpenseDetailItem({ item, locale }: { item: ExpenseCategory; locale: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[#E5DFD1] bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${item.color}20` }}
        >
          <span
            className="material-symbols-outlined text-xl"
            style={{ color: item.color }}
          >
            {item.icon}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
            {item.label}
          </span>
          <span className="text-xs tracking-[-0.02em] text-neutral-400">
            {item.subtitle}
          </span>
        </div>
      </div>
      <span className="text-base font-bold tracking-[-0.02em] text-neutral-700">
        {formatCurrency(item.value, locale)}
      </span>
    </div>
  );
}

export function BudgetSummary() {
  const locale = useLocale();
  const { data: budgetSummary, isLoading } = useBudgetSummary();

  const totalEstimated = budgetSummary?.totalEstimated ?? 0;
  const totalPaid = budgetSummary?.totalPaid ?? 0;
  const totalRemaining = budgetSummary?.totalRemaining ?? 0;

  const detailData: ExpenseCategory[] = [
    {
      label: "Prévisionnel",
      subtitle: "Budget total prévisionnel",
      value: totalEstimated,
      color: "#FF9F43",
      icon: "hourglass_top",
    },
    {
      label: "Payé",
      subtitle: "Acomptes + paiements effectués",
      value: totalPaid,
      color: "#48782E",
      icon: "credit_card",
    },
    {
      label: "Reste à payer",
      subtitle: "Solde restant",
      value: totalRemaining,
      color: "#FF696C",
      icon: "hourglass_bottom",
    },
  ];

  // For the donut chart: Payé and Reste à payer as % of Prévisionnel
  const chartData: ExpenseCategory[] = [
    {
      label: "Payé",
      subtitle: "",
      value: totalPaid,
      color: "#48782E",
      icon: "credit_card",
    },
    {
      label: "Reste à payer",
      subtitle: "",
      value: totalRemaining,
      color: "#FF696C",
      icon: "hourglass_bottom",
    },
  ];

  const chartTotal = totalEstimated;

  if (isLoading) {
    return (
      <div className="flex flex-1 gap-8">
        <div className="flex flex-1 flex-col gap-3">
          <div className="h-5 w-40 animate-pulse rounded bg-cream-100" />
          <div className="flex flex-col gap-2">
            <div className="h-16 animate-pulse rounded-xl bg-cream-100" />
            <div className="h-16 animate-pulse rounded-xl bg-cream-100" />
            <div className="h-16 animate-pulse rounded-xl bg-cream-100" />
          </div>
        </div>
        <div className="w-px bg-[#E5DFD1]" />
        <div className="flex flex-1 flex-col gap-3">
          <div className="h-5 w-40 animate-pulse rounded bg-cream-100" />
          <div className="flex items-center gap-10 px-5">
            <div className="h-[120px] w-[120px] animate-pulse rounded-full bg-cream-100" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 gap-8">
      <div className="flex flex-1 flex-col gap-3">
        <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
          Détail
        </h6>
        <div className="flex flex-col gap-2">
          {detailData.map((item) => (
            <ExpenseDetailItem key={item.label} item={item} locale={locale} />
          ))}
        </div>
      </div>

      <div className="w-px bg-[#E5DFD1]" />

      <div className="flex flex-1 flex-col gap-3">
        <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
          Répartition du budget
        </h6>
        <div className="flex items-center gap-10 px-5">
          <DonutChart data={chartData} />
          <div className="flex flex-col gap-3">
            {chartData.map((item) => (
              <LegendItem key={item.label} item={item} total={chartTotal} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
