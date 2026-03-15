'use client';

import { useCallback } from 'react';

type InlineTextCellProps = {
  value: string;
  guestId: string;
  field: string;
  isEditing: boolean;
  onStartEditing: (guestId: string, field: string) => void;
  onSave: (guestId: string, field: string, value: string) => void;
  onCancel: () => void;
  className?: string;
  placeholder?: string;
};

export function InlineTextCell({
  value,
  guestId,
  field,
  isEditing,
  onStartEditing,
  onSave,
  onCancel,
  className = 'text-sm leading-[150%] tracking-[-0.02em] text-black',
  placeholder = '—',
}: InlineTextCellProps) {
  const inputRef = useCallback((node: HTMLInputElement | null) => {
    if (node) {
      node.focus();
      node.select();
    }
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      const inputValue = e.currentTarget.value;
      if (inputValue !== value) {
        onSave(guestId, field, inputValue);
      } else {
        onCancel();
      }
    } else if (e.key === 'Escape') {
      onCancel();
    }
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const inputValue = e.currentTarget.value;
    if (inputValue !== value) {
      onSave(guestId, field, inputValue);
    } else {
      onCancel();
    }
  }

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        defaultValue={value}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={`${className} w-full bg-transparent border-b border-neutral-400 outline-none py-0`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onStartEditing(guestId, field);
      }}
      className={`${className} truncate block w-full text-left cursor-text rounded-sm transition-colors hover:bg-black/[0.03] ${!value ? 'text-black/30' : ''}`}
    >
      {value || <span className="material-symbols-outlined text-[14px]">add</span>}
    </button>
  );
}
