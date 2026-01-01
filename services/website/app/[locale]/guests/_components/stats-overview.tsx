'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';

type Stats = {
  total: number;
  responded: number;
  pending: number;
  declined: number;
};

export function StatsOverview() {
  const t = useTranslations('guests.stats');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch('/api/guests');
        if (response.ok) {
          const data = await response.json();
          setStats(data.stats);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const statItems = [
    { label: t('total'), value: stats?.total ?? 0 },
    { label: t('responded'), value: stats?.responded ?? 0 },
    { label: t('pending'), value: stats?.pending ?? 0 },
    { label: t('declined'), value: stats?.declined ?? 0 },
  ];

  return (
    <div className="grid grid-cols-4 gap-4">
      {statItems.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-6 shadow-sm">
          <p className="text-sm font-medium text-neutral-900 mb-2">{stat.label}</p>
          {loading ? (
            <div className="h-10 w-16 rounded bg-[#E5DFD1] animate-pulse" />
          ) : (
            <p className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
              {stat.value}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
