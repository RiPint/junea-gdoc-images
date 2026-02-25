"use client";

import { useMemo } from "react";
import { useGuestsList } from "@/hooks/use-guests";

type ResponseCategory = {
  label: string;
  value: number;
  color: string;
};

function calculateResponseData(
  total: number,
  responded: number,
  declined: number,
  pending: number
): ResponseCategory[] {
  if (total === 0) {
    return [
      { label: "Oui", value: 0, color: "#48782E" },
      { label: "Non", value: 0, color: "#FF696C" },
      { label: "En attente", value: 0, color: "#FFDC8E" },
    ];
  }

  return [
    {
      label: "Oui",
      value: Math.round((responded / total) * 1000) / 10,
      color: "#48782E",
    },
    {
      label: "Non",
      value: Math.round((declined / total) * 1000) / 10,
      color: "#FF696C",
    },
    {
      label: "En attente",
      value: Math.round((pending / total) * 1000) / 10,
      color: "#FFDC8E",
    },
  ];
}

const GAP_ANGLE = 4; // Gap between segments in degrees

function DonutChart({ data }: { data: ResponseCategory[] }) {
  // Calculate angles for each segment
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const segmentCount = data.filter((item) => item.value > 0).length;
  const totalGap = GAP_ANGLE * segmentCount;
  const availableAngle = 360 - totalGap;

  const segments = data.reduce<Array<ResponseCategory & { startAngle: number; endAngle: number }>>((acc, item, index) => {
    const angle = total > 0 ? (item.value / total) * availableAngle : 0;
    const startAngle = index === 0 ? -90 : acc[index - 1].endAngle + GAP_ANGLE;
    const endAngle = startAngle + angle;

    return [...acc, { ...item, startAngle, endAngle }];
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

function LegendItem({ item }: { item: ResponseCategory }) {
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
        {item.value}%
      </span>
    </div>
  );
}

function ResponseSummarySkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="h-5 w-48 animate-pulse rounded bg-cream-100" />
      <div className="flex items-center gap-10 px-5">
        <div className="h-[120px] w-[120px] animate-pulse rounded-full bg-cream-100" />
        <div className="flex flex-col gap-3">
          <div className="h-4 w-24 animate-pulse rounded bg-cream-100" />
          <div className="h-4 w-24 animate-pulse rounded bg-cream-100" />
          <div className="h-4 w-24 animate-pulse rounded bg-cream-100" />
        </div>
      </div>
    </div>
  );
}

export function ResponseSummary() {
  const { data: guestsData, isLoading } = useGuestsList();

  const stats = guestsData?.stats;

  const responseData = useMemo(() => {
    if (!stats) {
      return calculateResponseData(0, 0, 0, 0);
    }
    const { totalGuests, confirmed, declined, pending } = stats;
    return calculateResponseData(totalGuests, confirmed, declined, pending);
  }, [stats]);

  if (isLoading) {
    return <ResponseSummarySkeleton />;
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
        Récapitulatif des réponses
      </h6>
      <div className="flex items-center gap-10 px-5">
        <DonutChart data={responseData} />
        <div className="flex flex-col gap-3">
          {responseData.map((item) => (
            <LegendItem key={item.label} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

