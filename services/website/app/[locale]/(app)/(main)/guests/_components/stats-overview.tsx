'use client';

import { useState, useMemo, useCallback, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useGuestsList, type GuestsResponse } from '@/hooks/use-guests';
import { saveChildrenAgeThreshold } from '@actions/rsvp-form';

function computeConfirmedBreakdown(data: GuestsResponse | undefined, threshold: number) {
  if (!data) return { adults: 0, children: 0 };

  let adults = 0;
  let children = 0;

  for (const guest of data.data) {
    if (guest.attendanceStatus !== 'rsvp_accepted') continue;

    adults += 1;

    if (guest.plusOneName) {
      adults += 1;
    }

    for (const child of guest.children ?? []) {
      if (child.age != null && child.age >= threshold) {
        adults += 1;
      } else {
        children += 1;
      }
    }
  }

  return { adults, children };
}

export function StatsOverview() {
  const t = useTranslations('guests.stats');
  const { data, isLoading } = useGuestsList();
  const [, startTransition] = useTransition();

  const serverThreshold = data?.stats.childrenAgeThreshold ?? 12;
  const [localThreshold, setLocalThreshold] = useState<number | null>(null);
  const threshold = localThreshold ?? serverThreshold;

  const { adults: confirmedAdults, children: confirmedChildren } = useMemo(
    () => computeConfirmedBreakdown(data, threshold),
    [data, threshold]
  );

  const saveThreshold = useCallback((value: number) => {
    startTransition(() => {
      saveChildrenAgeThreshold(value);
    });
  }, [startTransition]);

  const handleThresholdChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= 25) {
      setLocalThreshold(val);
      saveThreshold(val);
    }
  }, [saveThreshold]);

  const stats = data?.stats;

  return (
    <div className="flex gap-4">
      {/* Total persons badge */}
      <div className="flex-1 rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-4">
        <div className="flex flex-col gap-[2.5px]">
          <p className="text-sm font-medium leading-[150%] tracking-[-0.02em] text-neutral-800">
            {t('total_persons')}
          </p>
          {isLoading ? (
            <div className="h-[42px] w-16 rounded bg-[#E5DFD1] animate-pulse" />
          ) : (
            <p className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-800">
              {stats?.totalPersons ?? 0}
            </p>
          )}
        </div>
      </div>

      {/* Confirmed badge with adult/children breakdown + threshold */}
      <div className="flex-1 rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-4">
        <div className="flex flex-col gap-[2.5px]">
          <p className="text-sm font-medium leading-[150%] tracking-[-0.02em] text-neutral-800">
            {t('confirmed')}
          </p>
          {isLoading ? (
            <div className="h-[42px] w-16 rounded bg-[#E5DFD1] animate-pulse" />
          ) : (
            <>
              <p className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-800">
                {confirmedAdults + confirmedChildren}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs text-neutral-500">
                  {confirmedAdults} {t('adults').toLowerCase()}
                </span>
                <span className="text-xs text-neutral-500">
                  {confirmedChildren} {t('children').toLowerCase()} ({'<'} {threshold} {t('years_old')})
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <label className="text-[11px] text-neutral-400" htmlFor="age-threshold">
                  {t('age_threshold')}
                </label>
                <input
                  id="age-threshold"
                  type="number"
                  min={1}
                  max={25}
                  value={threshold}
                  onChange={handleThresholdChange}
                  className="w-14 rounded-lg border border-[#E5DFD1] bg-white px-2 py-1 text-xs text-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-400"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Pending / Declined badges */}
      {[
        { label: t('pending'), value: stats?.pending ?? 0 },
        { label: t('declined'), value: stats?.declined ?? 0 },
      ].map((stat) => (
        <div
          key={stat.label}
          className="flex-1 rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-4"
        >
          <div className="flex flex-col gap-[2.5px]">
            <p className="text-sm font-medium leading-[150%] tracking-[-0.02em] text-neutral-800">
              {stat.label}
            </p>
            {isLoading ? (
              <div className="h-[42px] w-16 rounded bg-[#E5DFD1] animate-pulse" />
            ) : (
              <p className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-800">
                {stat.value}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
