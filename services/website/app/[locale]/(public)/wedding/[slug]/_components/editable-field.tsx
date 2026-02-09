'use client';

import { 
  useState, 
  useRef, 
  useEffect, 
  useCallback, 
  type ReactNode,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import { useEditMode } from './edit-mode-context';

type EditableFieldProps = {
  /** Unique identifier for this field (e.g., "header.title") */
  fieldId: string;
  /** Section this field belongs to */
  sectionId: string;
  /** Current value */
  value: string;
  /** Placeholder when empty */
  placeholder?: string;
  /** The rendered content (children) */
  children: ReactNode;
  /** Input type: text for short text, textarea for long text */
  inputType?: 'text' | 'textarea' | 'url';
  /** Label shown in the editor popup */
  label?: string;
  /** Custom styles to apply to the wrapper */
  style?: CSSProperties;
  /** Custom className for the wrapper */
  className?: string;
};

type DropdownPosition = {
  top: number;
  left: number;
  direction: 'below' | 'above';
  align: 'left' | 'right' | 'center';
};

export function EditableField({
  fieldId,
  sectionId,
  value,
  placeholder = 'Click to edit...',
  children,
  inputType = 'text',
  label,
  style,
  className = '',
}: EditableFieldProps) {
  const { isEditMode, onFieldUpdate } = useEditMode();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [position, setPosition] = useState<DropdownPosition | null>(null);
  
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Update editValue when value prop changes
  useEffect(() => {
    setEditValue(value);
  }, [value]);

  // Calculate dropdown position
  const calculatePosition = useCallback(() => {
    if (!wrapperRef.current) return null;

    const rect = wrapperRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    
    const dropdownHeight = inputType === 'textarea' ? 150 : 80;
    const dropdownWidth = 300;
    
    // Determine vertical direction
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const direction: 'below' | 'above' = spaceBelow >= dropdownHeight ? 'below' : 
                                          spaceAbove >= dropdownHeight ? 'above' : 'below';
    
    // Determine horizontal alignment
    const spaceRight = viewportWidth - rect.left;
    const spaceLeft = rect.right;
    let align: 'left' | 'right' | 'center' = 'left';
    let left = rect.left;
    
    if (spaceRight < dropdownWidth && spaceLeft >= dropdownWidth) {
      align = 'right';
      left = rect.right - dropdownWidth;
    } else if (spaceRight >= dropdownWidth / 2 && spaceLeft >= dropdownWidth / 2) {
      align = 'center';
      left = rect.left + (rect.width / 2) - (dropdownWidth / 2);
    }
    
    // Clamp to viewport
    left = Math.max(8, Math.min(left, viewportWidth - dropdownWidth - 8));
    
    const top = direction === 'below' 
      ? rect.bottom + 8 
      : rect.top - dropdownHeight - 8;

    return { top, left, direction, align };
  }, [inputType]);

  // Handle click to open editor
  const handleClick = useCallback((e: React.MouseEvent) => {
    if (!isEditMode) return;
    
    e.stopPropagation();
    setPosition(calculatePosition());
    setIsEditing(true);
  }, [isEditMode, calculatePosition]);

  // Focus input when opening
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLInputElement) {
        inputRef.current.select();
      }
    }
  }, [isEditing]);

  // Handle save
  const handleSave = useCallback(() => {
    onFieldUpdate(sectionId, fieldId, editValue);
    setIsEditing(false);
  }, [onFieldUpdate, sectionId, fieldId, editValue]);

  // Handle cancel
  const handleCancel = useCallback(() => {
    setEditValue(value);
    setIsEditing(false);
  }, [value]);

  // Handle click outside
  useEffect(() => {
    if (!isEditing) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(e.target as Node) &&
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        handleCancel();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isEditing, handleCancel]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleCancel();
    } else if (e.key === 'Enter' && inputType !== 'textarea') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Enter' && e.metaKey && inputType === 'textarea') {
      e.preventDefault();
      handleSave();
    }
  }, [handleCancel, handleSave, inputType]);

  // Don't add any wrapper in non-edit mode
  if (!isEditMode) {
    return <>{children}</>;
  }

  return (
    <>
      <div
        ref={wrapperRef}
        onClick={handleClick}
        className={`relative cursor-pointer group ${className}`}
        style={style}
        data-editable-field={fieldId}
      >
        {/* Hover indicator */}
        <div className="absolute inset-0 -m-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border-2 border-dashed border-[#FF696C]/50" />
        
        {/* Edit icon on hover */}
        <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          <div className="w-5 h-5 bg-[#FF696C] rounded-full flex items-center justify-center">
            <span 
              className="text-white text-[10px]"
              style={{ fontFamily: 'Material Symbols Outlined' }}
            >
              edit
            </span>
          </div>
        </div>
        
        {children}
      </div>

      {/* Editor Dropdown Portal */}
      {isEditing && position && typeof document !== 'undefined' && createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[10000] bg-white rounded-xl shadow-lg border border-[#E5DFD1] overflow-hidden"
          style={{
            top: position.top,
            left: position.left,
            width: 300,
          }}
        >
          {/* Header */}
          <div className="px-3 py-2 bg-cream-50 border-b border-[#E5DFD1] flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-700">
              {label || fieldId}
            </span>
            <button
              type="button"
              onClick={handleCancel}
              className="text-neutral-400 hover:text-neutral-600"
            >
              <span 
                className="text-[16px]"
                style={{ fontFamily: 'Material Symbols Outlined' }}
              >
                close
              </span>
            </button>
          </div>

          {/* Input */}
          <div className="p-3">
            {inputType === 'textarea' ? (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                rows={4}
                className="w-full px-3 py-2 text-sm border border-[#E5DFD1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF696C]/30 focus:border-[#FF696C] resize-none"
              />
            ) : (
              <input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                type={inputType === 'url' ? 'url' : 'text'}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full px-3 py-2 text-sm border border-[#E5DFD1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF696C]/30 focus:border-[#FF696C]"
              />
            )}
          </div>

          {/* Actions */}
          <div className="px-3 pb-3 flex items-center justify-between">
            <span className="text-[10px] text-neutral-400">
              {inputType === 'textarea' ? '⌘+Enter to save' : 'Enter to save'}
            </span>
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
