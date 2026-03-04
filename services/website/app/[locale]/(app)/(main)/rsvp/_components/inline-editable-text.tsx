'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

type InlineEditableTextProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  label?: string;
};

export function InlineEditableText({ value, onChange, className, style, placeholder, label }: InlineEditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!wrapperRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const dropdownWidth = 300;
    let left = rect.left + (rect.width / 2) - (dropdownWidth / 2);
    left = Math.max(8, Math.min(left, window.innerWidth - dropdownWidth - 8));

    setPosition({ top: rect.bottom + 8, left });
    setDraft(value);
    setIsEditing(true);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = useCallback(() => {
    if (draft.trim() && draft !== value) {
      onChange(draft.trim());
    }
    setIsEditing(false);
  }, [draft, value, onChange]);

  const handleCancel = useCallback(() => {
    setDraft(value);
    setIsEditing(false);
  }, [value]);

  useEffect(() => {
    if (!isEditing) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
        wrapperRef.current && !wrapperRef.current.contains(e.target as Node)
      ) {
        handleCancel();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isEditing, handleCancel]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  }

  return (
    <>
      <div
        ref={wrapperRef}
        onClick={handleClick}
        className={`relative cursor-pointer group ${className}`}
        style={style}
      >
        <div className="absolute inset-0 -m-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border-2 border-dashed border-[#FF696C]/50" />
        <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          <div className="w-5 h-5 bg-[#FF696C] rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-[10px]">edit</span>
          </div>
        </div>
        {value || <span className="opacity-40">{placeholder}</span>}
      </div>

      {isEditing && position && typeof document !== 'undefined' && createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[10000] bg-white rounded-xl shadow-lg border border-[#E5DFD1] overflow-hidden"
          style={{ top: position.top, left: position.left, width: 300 }}
        >
          <div className="px-3 py-2 bg-cream-50 border-b border-[#E5DFD1] flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-700">{label || placeholder}</span>
            <button type="button" onClick={handleCancel} className="text-neutral-400 hover:text-neutral-600">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
          <div className="p-3">
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full px-3 py-2 text-sm border border-[#E5DFD1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF696C]/30 focus:border-[#FF696C]"
            />
          </div>
          <div className="px-3 pb-3 flex items-center justify-between">
            <span className="text-[10px] text-neutral-400">Enter pour enregistrer</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-cream-100 rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-3 py-1.5 text-xs font-medium text-white bg-[#FF696C] hover:bg-[#FF5558] rounded-lg transition-colors"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
