'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { GiftItemCard } from './gift-item-card';
import type { GiftItem } from './cagnotte-types';
import { addGiftItem, updateGiftItem, deleteGiftItem, reorderGiftItems } from '@actions/cagnotte';

type GiftListEditorProps = {
  items: GiftItem[];
  onItemsChange: (items: GiftItem[]) => void;
};

export function GiftListEditor({ items, onItemsChange }: GiftListEditorProps) {
  const t = useTranslations('cagnotte.builder.gift_list');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAmount, setNewAmount] = useState('');

  async function handleAddItem() {
    if (!newTitle || !newAmount) return;
    setIsAdding(true);
    try {
      const item = await addGiftItem({
        title: newTitle,
        description: newDescription || undefined,
        targetAmount: Number(newAmount),
      });
      if (item) {
        onItemsChange([...items, item as GiftItem]);
        setNewTitle('');
        setNewDescription('');
        setNewAmount('');
      }
    } catch (error) {
      console.error('Failed to add gift item:', error);
    } finally {
      setIsAdding(false);
    }
  }

  async function handleUpdateItem(id: string, updates: Partial<GiftItem>) {
    try {
      const updated = await updateGiftItem(id, {
        title: updates.title,
        description: updates.description ?? undefined,
        targetAmount: updates.targetAmount,
      });
      if (updated) {
        onItemsChange(items.map((i) => (i.id === id ? { ...i, ...updated } : i)));
      }
    } catch (error) {
      console.error('Failed to update gift item:', error);
    }
  }

  async function handleDeleteItem(id: string) {
    try {
      await deleteGiftItem(id);
      onItemsChange(items.filter((i) => i.id !== id));
    } catch (error) {
      console.error('Failed to delete gift item:', error);
    }
  }

  async function handleMoveItem(index: number, direction: 'up' | 'down') {
    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
    onItemsChange(newItems);

    try {
      await reorderGiftItems(newItems.map((i) => i.id));
    } catch (error) {
      console.error('Failed to reorder:', error);
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-neutral-900 tracking-[-0.02em]">{t('title')}</h3>

      {items.length === 0 && (
        <p className="text-xs text-neutral-400 py-4 text-center">{t('empty')}</p>
      )}

      <div className="space-y-2">
        {items.map((item, index) => (
          <GiftItemCard
            key={item.id}
            item={item}
            onUpdate={(updates) => handleUpdateItem(item.id, updates)}
            onDelete={() => handleDeleteItem(item.id)}
            onMoveUp={index > 0 ? () => handleMoveItem(index, 'up') : undefined}
            onMoveDown={index < items.length - 1 ? () => handleMoveItem(index, 'down') : undefined}
          />
        ))}
      </div>

      {/* Add new item form */}
      <div className="border border-dashed border-[#E5DFD1] rounded-xl p-3 space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t('item_title')}
            className="flex-1 px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
          <input
            type="number"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder={t('item_amount')}
            className="w-[120px] px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
        </div>
        <input
          type="text"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder={t('item_description')}
          className="w-full px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
        />
        <button
          onClick={handleAddItem}
          disabled={isAdding || !newTitle || !newAmount}
          className="px-4 py-1.5 bg-[#FF696C] text-cream-50 text-xs font-medium rounded-full hover:bg-[#e85c5f] transition-colors disabled:opacity-50"
        >
          {isAdding ? '...' : t('add_item')}
        </button>
      </div>
    </div>
  );
}
