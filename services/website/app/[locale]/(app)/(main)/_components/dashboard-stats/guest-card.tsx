"use client";

import { useTranslations } from "next-intl";
import { useGuestStats } from "@/hooks/use-guests";

type GuestCardProps = {
  isSelected?: boolean;
  onClick?: () => void;
};

export function GuestCard({ isSelected = false, onClick }: GuestCardProps) {
  const t = useTranslations("guests.stats");
  const { data: stats, isLoading } = useGuestStats();
  const totalPersons = stats?.totalPersons ?? 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex-1 cursor-pointer overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-100 text-left transition-all hover:border-neutral-400"
    >
      {isSelected && (
        <>
          <div className="absolute -left-[76px] top-[84px] h-[135px] w-[135px] rounded-full bg-[#FF450D] opacity-50 blur-[56px]" />
          <div className="absolute -top-[54px] left-[80px] h-[109px] w-[174px] rounded-full bg-[#FFCE60] opacity-60 blur-[54px]" />
        </>
      )}

      <div className="relative flex flex-col gap-2.5 p-4">
        <div className="flex items-center">
          <span className="material-symbols-outlined text-xl text-neutral-700">
            group
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
            {t("total_persons")}
          </span>

          <div className="flex items-center justify-between gap-1">
            {isLoading ? (
              <div className="h-10 w-16 animate-pulse rounded bg-cream-50" />
            ) : (
              <span className="text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-700">
                {totalPersons}
              </span>
            )}
          </div>

          {!isLoading && stats && (
            <div className="flex flex-col gap-0.5 mt-1">
              <span className="text-xs text-neutral-500">
                <span className="font-semibold text-neutral-600">{stats.confirmed}</span> {t("confirmed").toLowerCase()} · <span className="font-semibold text-neutral-600">{stats.pending}</span> {t("pending").toLowerCase()} · <span className="font-semibold text-neutral-600">{stats.declined}</span> {t("declined").toLowerCase()}
              </span>
              <span className="text-xs text-neutral-500">
                <span className="font-semibold text-neutral-600">{stats.adults}</span> {t("adults").toLowerCase()} · <span className="font-semibold text-neutral-600">{stats.children}</span> {t("children").toLowerCase()} ({"<"} {stats.childrenAgeThreshold} {t("years_old")})
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
