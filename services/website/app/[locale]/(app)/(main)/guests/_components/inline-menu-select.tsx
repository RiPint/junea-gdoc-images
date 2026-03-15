'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { useMenus, menuKeys } from '@/hooks/use-menus';
import { useQueryClient } from '@tanstack/react-query';
import { MenuBadge } from './guest-table-cells';

type InlineMenuSelectProps = {
  position: { top: number; left: number };
  currentMenuId: string | null;
  currentMenuName: string | undefined;
  onSelect: (menuId: string | null, menuName: string | null) => void;
  onClose: () => void;
};

export function InlineMenuSelect({
  position,
  currentMenuId,
  currentMenuName,
  onSelect,
  onClose,
}: InlineMenuSelectProps) {
  const t = useTranslations('guests');
  const [search, setSearch] = useState('');
  const [showCreateInput, setShowCreateInput] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');
  const [creating, setCreating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const createInputRef = useRef<HTMLInputElement>(null);
  const { data: menus = [] } = useMenus();
  const queryClient = useQueryClient();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (showCreateInput) {
      createInputRef.current?.focus();
    }
  }, [showCreateInput]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const filtered = menus.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateMenu = async () => {
    if (!newMenuName.trim() || creating) return;

    setCreating(true);
    try {
      const response = await fetch('/api/menus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newMenuName.trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        const created = data.data;
        await queryClient.invalidateQueries({ queryKey: menuKeys.all });
        onSelect(created.id, created.name);
        onClose();
      }
    } catch (error) {
      console.error('Error creating menu:', error);
    } finally {
      setCreating(false);
    }
  };

  return createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-50 w-52 rounded-xl bg-white shadow-xlarge border border-[#E5DFD1] animate-[fadeIn_100ms_ease-out] overflow-hidden"
      style={{ top: position.top, left: position.left }}
    >
      <div className="p-2">
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('actions.search')}
          className="w-full rounded-lg border border-[#E5DFD1] bg-cream-50 px-3 py-1.5 text-xs text-neutral-900 placeholder-neutral-400 outline-none focus:border-neutral-400"
        />
      </div>
      <div className="max-h-48 overflow-y-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => {
            onSelect(null, null);
            onClose();
          }}
          className={`flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-black/[0.04] ${currentMenuId === null ? 'bg-black/[0.04]' : ''}`}
        >
          <span className="text-neutral-400">{t('actions.no_menu')}</span>
        </button>
        {filtered.map((menu) => (
          <button
            key={menu.id}
            type="button"
            onClick={() => {
              onSelect(menu.id, menu.name);
              onClose();
            }}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-black/[0.04] ${currentMenuId === menu.id ? 'bg-black/[0.04]' : ''}`}
          >
            <MenuBadge menuName={menu.name} />
          </button>
        ))}
      </div>
      <div className="border-t border-[#E5DFD1] p-1">
        {showCreateInput ? (
          <div className="flex items-center gap-1 p-1">
            <input
              ref={createInputRef}
              type="text"
              value={newMenuName}
              onChange={(e) => setNewMenuName(e.target.value)}
              placeholder={t('form.new_menu_placeholder')}
              className="min-w-0 flex-1 rounded-lg border border-[#E5DFD1] bg-cream-50 px-2 py-1 text-xs text-neutral-900 placeholder-neutral-400 outline-none focus:border-neutral-400"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateMenu();
                }
                if (e.key === 'Escape') {
                  setShowCreateInput(false);
                  setNewMenuName('');
                }
              }}
            />
            <button
              type="button"
              onClick={handleCreateMenu}
              disabled={creating || !newMenuName.trim()}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              title={t('form.create_menu')}
            >
              <span className="material-symbols-outlined text-[14px]">
                {creating ? 'progress_activity' : 'check'}
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowCreateInput(true)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-neutral-600 transition-colors hover:bg-black/[0.04]"
          >
            <span className="material-symbols-outlined text-[14px]">add</span>
            {t('form.add_menu')}
          </button>
        )}
      </div>
    </div>,
    document.body
  );
}
