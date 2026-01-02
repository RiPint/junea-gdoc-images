'use client';

import { useTranslations } from 'next-intl';
import { useState, useRef, useEffect, useCallback } from 'react';
import { ViewTransition } from 'react';
import { createPortal } from 'react-dom';
import { AddGuestModal } from './add-guest-modal';

export function GuestsHeader({ onGuestAdded }: { onGuestAdded?: () => void }) {
  const t = useTranslations('guests');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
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

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddClick = () => {
    setShowDropdown(false);
    setShowAddModal(true);
  };

  return (
    <>
      <div className="flex items-end justify-between">
        <div className="space-y-1">
          <ViewTransition name="section-title">
            <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
              {t('title')}
            </h2>
          </ViewTransition>
          <ViewTransition name="section-subtitle">
            <p className="text-sm text-neutral-600">
              {t('subtitle')}
            </p>
          </ViewTransition>
        </div>

        <ViewTransition name="section-action">
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 text-white transition-colors hover:bg-neutral-800"
            title={t('actions.add')}
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
          </button>
        </ViewTransition>
      </div>

      {showDropdown && createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[9999] w-48 rounded-xl border border-[#E5DFD1] bg-white p-1 shadow-xlarge"
          style={{ top: dropdownPosition.top, right: dropdownPosition.right }}
        >
          <button
            type="button"
            onClick={handleAddClick}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-cream-100"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            {t('actions.add_guest')}
          </button>
          <button
            type="button"
            disabled
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-400"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            {t('actions.import')}
          </button>
        </div>,
        document.body
      )}

      <AddGuestModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          onGuestAdded?.();
          window.location.reload();
        }}
      />
    </>
  );
}
