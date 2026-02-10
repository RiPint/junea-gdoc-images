'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { GiftItem } from './cagnotte-types';

type GiftItemCardProps = {
  item: GiftItem;
  onUpdate: (updates: Partial<GiftItem>) => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
};

export function GiftItemCard({ item, onUpdate, onDelete, onMoveUp, onMoveDown }: GiftItemCardProps) {
  const t = useTranslations('cagnotte.builder.gift_list');
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editAmount, setEditAmount] = useState(String(item.targetAmount));

  const funded = item.funded ?? 0;
  const progress = item.targetAmount > 0 ? Math.min(100, (funded / item.targetAmount) * 100) : 0;

  function handleSave() {
    onUpdate({ title: editTitle, targetAmount: Number(editAmount) || item.targetAmount });
    setIsEditing(false);
  }

  return (
    <div className="flex items-center gap-2 p-3 rounded-xl border border-[#E5DFD1] bg-cream-50">
      {/* Drag handle / reorder */}
      <div className="flex flex-col gap-0.5">
        {onMoveUp && (
          <button onClick={onMoveUp} className="text-neutral-400 hover:text-neutral-600" title="Move up">
            <span className="material-symbols-outlined text-[14px]">expand_less</span>
          </button>
        )}
        {onMoveDown && (
          <button onClick={onMoveDown} className="text-neutral-400 hover:text-neutral-600" title="Move down">
            <span className="material-symbols-outlined text-[14px]">expand_more</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <div className="flex gap-2 items-center">
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="flex-1 px-2 py-1 bg-white border border-[#E5DFD1] rounded-lg text-xs focus:outline-none"
            />
            <input
              type="number"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              className="w-[80px] px-2 py-1 bg-white border border-[#E5DFD1] rounded-lg text-xs focus:outline-none"
            />
            <button onClick={handleSave} className="text-xs text-[#FF696C] font-medium">OK</button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-900 truncate">{item.title}</span>
              <span className="text-xs font-medium text-neutral-700 shrink-0 ml-2">
                {item.targetAmount.toLocaleString('fr-FR')} €
              </span>
            </div>
            {/* Progress bar */}
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-[#E5DFD1] rounded-full overflow-hidden">
                <div className="h-full bg-[#FF696C] rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[10px] text-neutral-500 shrink-0">
                {progress > 0 ? `${Math.round(progress)}%` : t('remaining')}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-0.5">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="p-1 text-neutral-400 hover:text-neutral-600"
          title="Edit"
        >
          <span className="material-symbols-outlined text-[16px]">edit</span>
        </button>
        <button onClick={onDelete} className="p-1 text-neutral-400 hover:text-red-500" title="Delete">
          <span className="material-symbols-outlined text-[16px]">delete</span>
        </button>
      </div>
    </div>
  );
}
