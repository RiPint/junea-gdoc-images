'use client';

import { useTranslations } from 'next-intl';

type GiftItem = {
  id: string;
  title: string;
  description: string | null;
  targetAmount: number;
  imageUrl: string | null;
};

type GiftListPublicProps = {
  items: GiftItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string | null) => void;
  accentColor?: string;
};

export function GiftListPublic({ items, selectedItemId, onSelectItem, accentColor = '#FF696C' }: GiftListPublicProps) {
  const t = useTranslations('cagnotte.public');

  return (
    <div>
      <h3 className="font-heading text-xl font-bold tracking-[-0.02em] text-neutral-900 mb-4">
        {t('gift_list')}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((item) => {
          const isSelected = selectedItemId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(isSelected ? null : item.id)}
              className={`text-left rounded-xl border p-4 transition-colors ${
                isSelected
                  ? ''
                  : 'border-[#E5DFD1] bg-cream-50 hover:border-neutral-300'
              }`}
              style={isSelected ? { borderColor: accentColor, backgroundColor: `${accentColor}15` } : undefined}
            >
              {item.imageUrl && (
                <div
                  className="w-full h-[120px] rounded-lg bg-cover bg-center mb-3"
                  style={{ backgroundImage: `url(${item.imageUrl})` }}
                />
              )}
              <h4 className="text-sm font-bold text-neutral-900 mb-1">{item.title}</h4>
              {item.description && (
                <p className="text-xs text-neutral-500 mb-2 line-clamp-2">{item.description}</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-neutral-700">
                  {item.targetAmount.toLocaleString('fr-FR')} €
                </span>
                {isSelected && (
                  <span className="text-xs font-medium" style={{ color: accentColor }}>{t('contribute')}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
