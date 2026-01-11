'use client';

import { useTranslations } from 'next-intl';
import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@/i18n/routing';

type GuestRowActionsProps = {
  guestId: number;
  buildHref: (path: string) => string;
  onDelete: () => void;
};

export function GuestRowActions({ guestId, buildHref, onDelete }: GuestRowActionsProps) {
  const t = useTranslations('guests');
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.right - 160, // 160px is dropdown width (w-40)
      });
    }
  }, []);

  useEffect(() => {
    if (showDropdown) {
      updatePosition();
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
    }
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [showDropdown, updatePosition]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setShowDropdown(false);
      }
    }

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  const handleDelete = () => {
    setShowDropdown(false);
    onDelete();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
        title={t('actions.more_options')}
      >
        <span className="material-symbols-outlined">more_horiz</span>
      </button>

      {showDropdown && createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[9999] w-40 rounded-xl border border-[#E5DFD1] bg-white py-1 shadow-xlarge"
          style={{ top: dropdownPosition.top, left: dropdownPosition.left }}
        >
          <Link
            href={buildHref(`/guests/${guestId}/edit`)}
            prefetch={false}
            onClick={() => setShowDropdown(false)}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-neutral-700 transition-colors hover:bg-cream-100"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            {t('actions.edit')}
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
            {t('actions.delete')}
          </button>
        </div>,
        document.body
      )}
    </>
  );
}
