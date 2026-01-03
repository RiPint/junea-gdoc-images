"use client";

import { useMemo } from "react";
import { useGuestsList, type ExtendedGuest } from "@/hooks/use-guests";

type ResponseCategory = {
  label: string;
  value: number;
  color: string;
};

type TopResponse = {
  label: string;
  responded: number;
  total: number;
  color: string;
};

const CATEGORY_COLORS = ["#CDEDFF", "#FFDC8E", "#FF696C", "#FFE0E1"];

function calculateResponseData(
  total: number,
  responded: number,
  declined: number,
  pending: number
): ResponseCategory[] {
  if (total === 0) {
    return [
      { label: "OUI", value: 0, color: "#FFDC8E" },
      { label: "NON", value: 0, color: "#FF696C" },
      { label: "EN ATTENTE", value: 0, color: "#FFE0E1" },
    ];
  }

  return [
    {
      label: "OUI",
      value: Math.round((responded / total) * 1000) / 10,
      color: "#FFDC8E",
    },
    {
      label: "NON",
      value: Math.round((declined / total) * 1000) / 10,
      color: "#FF696C",
    },
    {
      label: "EN ATTENTE",
      value: Math.round((pending / total) * 1000) / 10,
      color: "#FFE0E1",
    },
  ];
}

function calculateTopResponses(guests: ExtendedGuest[]): TopResponse[] {
  const categoryMap = new Map<
    string,
    { responded: number; total: number }
  >();

  for (const guest of guests) {
    const categoryName = guest.category?.name ?? "Sans catégorie";
    const current = categoryMap.get(categoryName) ?? { responded: 0, total: 0 };

    current.total += 1;
    if (guest.attendanceStatus === "rsvp_accepted") {
      current.responded += 1;
    }

    categoryMap.set(categoryName, current);
  }

  return Array.from(categoryMap.entries())
    .map(([label, { responded, total }], index) => ({
      label,
      responded,
      total,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);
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

function TopResponseItem({ item }: { item: TopResponse }) {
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
        {item.responded}/{item.total}
      </span>
    </div>
  );
}

function ResponseSummarySkeleton() {
  return (
    <div className="flex flex-1 gap-8">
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
      <div className="w-px bg-[#E5DFD1]" />
      <div className="flex flex-1 flex-col gap-3">
        <div className="h-5 w-32 animate-pulse rounded bg-cream-100" />
        <div className="flex flex-col gap-3">
          <div className="h-4 w-full animate-pulse rounded bg-cream-100" />
          <div className="h-4 w-full animate-pulse rounded bg-cream-100" />
          <div className="h-4 w-full animate-pulse rounded bg-cream-100" />
          <div className="h-4 w-full animate-pulse rounded bg-cream-100" />
        </div>
      </div>
    </div>
  );
}

export function ResponseSummary() {
  const { data: guestsData, isLoading } = useGuestsList();

  const stats = guestsData?.stats;
  const guests = guestsData?.data;

  const responseData = useMemo(() => {
    if (!stats) {
      return calculateResponseData(0, 0, 0, 0);
    }
    const { total, responded, declined, pending } = stats;
    return calculateResponseData(total, responded, declined, pending);
  }, [stats]);

  const topResponses = useMemo(() => {
    if (!guests) {
      return [];
    }
    return calculateTopResponses(guests);
  }, [guests]);

  if (isLoading) {
    return <ResponseSummarySkeleton />;
  }

  return (
    <div className="flex flex-1 gap-8">
      {/* Donut Chart Section */}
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

      {/* Vertical Divider */}
      <div className="w-px bg-[#E5DFD1]" />

      {/* Top Responses Section */}
      <div className="flex flex-1 flex-col gap-3">
        <h6 className="text-base font-bold tracking-[-0.02em] text-neutral-700">
          Top réponses
        </h6>
        <div className="flex flex-col gap-3">
          {topResponses.length > 0 ? (
            topResponses.map((item) => (
              <TopResponseItem key={item.label} item={item} />
            ))
          ) : (
            <p className="text-sm text-neutral-400">Aucune catégorie</p>
          )}
        </div>
      </div>
    </div>
  );
}

