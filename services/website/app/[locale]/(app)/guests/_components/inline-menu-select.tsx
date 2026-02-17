'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { useMenus } from '@/hooks/use-menus';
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
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: menus = [] } = useMenus();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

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
    </div>,
    document.body
  );
}
