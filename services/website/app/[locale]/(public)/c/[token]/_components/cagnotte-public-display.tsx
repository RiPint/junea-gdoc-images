'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ContributionForm } from './contribution-form';
import { GiftListPublic } from './gift-list-public';

type PublicPotData = {
  title: string;
  description: string;
  objective: string | null;
  goal: number;
  mode: 'free' | 'gift_list' | 'both';
  theme: string;
  coverImage: string | null;
  coverImageHeight: number;
  coverImagePosition: string;
  titleFont: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  accentColor: string | null;
  totalCollected: number;
  contributionsCount: number;
  items: Array<{
    id: string;
    title: string;
    description: string | null;
    targetAmount: number;
    imageUrl: string | null;
  }>;
};

type CagnottePublicDisplayProps = {
  data: PublicPotData;
  token: string;
};

const VALID_POSITIONS = new Set(['top', 'center', 'bottom']);

export function CagnottePublicDisplay({ data, token }: CagnottePublicDisplayProps) {
  const t = useTranslations('cagnotte.public');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const progress = data.goal > 0 ? Math.min(100, (data.totalCollected / data.goal) * 100) : 0;
  const accentColor = data.accentColor || '#FF696C';
  const coverHeight = Math.max(80, Math.min(400, data.coverImageHeight || 200));
  const coverPosition = VALID_POSITIONS.has(data.coverImagePosition) ? data.coverImagePosition : 'center';

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: data.backgroundColor || undefined,
        fontFamily: data.titleFont ? `'${data.titleFont}', sans-serif` : undefined,
        color: data.textColor || undefined,
      }}
    >
      {/* Hero */}
      <div className="relative w-full">
        {data.coverImage && (
          <div
            className="w-full bg-cover"
            style={{
              backgroundImage: `url(${data.coverImage})`,
              height: `${coverHeight}px`,
              backgroundPosition: coverPosition,
            }}
          />
        )}
        <div className={`w-full max-w-[800px] mx-auto px-4 ${data.coverImage ? '-mt-16 relative z-10' : 'pt-12'}`}>
          <div className="bg-cream-50 rounded-2xl border border-[#E5DFD1] p-6 md:p-8 shadow-medium">
            <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-[-0.03em] text-neutral-900 mb-2">
              {data.title}
            </h1>
            {data.description && (
              <p className="text-sm text-neutral-600 leading-[150%] mb-4">{data.description}</p>
            )}
            {data.objective && (
              <p className="text-xs text-neutral-500 italic mb-4">{data.objective}</p>
            )}

            {/* Progress */}
            <div className="space-y-2">
              <div className="flex items-end justify-between">
                <span className="text-2xl font-bold text-neutral-900">
                  {data.totalCollected.toLocaleString('fr-FR')} €
                </span>
                <span className="text-xs text-neutral-500">
                  {t('progress', {
                    amount: data.totalCollected.toLocaleString('fr-FR'),
                    goal: data.goal.toLocaleString('fr-FR'),
                  })}
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#E5DFD1] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, backgroundColor: accentColor }}
                />
              </div>
              <p className="text-xs text-neutral-400">
                {t('contributors', { count: data.contributionsCount })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-[800px] mx-auto px-4 py-8 space-y-8">
        {/* Gift list (if mode includes it) */}
        {(data.mode === 'gift_list' || data.mode === 'both') && data.items.length > 0 && (
          <GiftListPublic
            items={data.items}
            selectedItemId={selectedItemId}
            onSelectItem={setSelectedItemId}
            accentColor={accentColor}
          />
        )}

        {/* Contribution form */}
        {(data.mode === 'free' || data.mode === 'both') && (
          <ContributionForm token={token} selectedItemId={selectedItemId} accentColor={accentColor} />
        )}

        {/* Gift list only mode — show form for selected item */}
        {data.mode === 'gift_list' && selectedItemId && (
          <ContributionForm token={token} selectedItemId={selectedItemId} accentColor={accentColor} />
        )}
      </div>
    </div>
  );
}
