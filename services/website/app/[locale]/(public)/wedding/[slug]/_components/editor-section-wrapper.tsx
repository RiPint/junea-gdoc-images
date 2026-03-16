'use client';

import { useEffect, useState, useCallback, type ReactNode } from 'react';

type EditorSectionWrapperProps = {
  sectionId: string;
  children: ReactNode;
  isEditorMode: boolean;
  canDelete?: boolean;
};

/**
 * Wrapper component that adds editor mode functionality to wedding site sections.
 * When in editor mode (loaded in iframe from builder), this component:
 * - Highlights the section on hover with a red border
 * - Shows a floating action bar with move/delete controls
 * - Communicates with the parent builder via postMessage
 */
export function EditorSectionWrapper({
  sectionId,
  children,
  isEditorMode,
  canDelete = true,
}: EditorSectionWrapperProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = useCallback(() => {
    if (!isEditorMode) return;
    setIsHovered(true);
    // Notify parent about hover
    window.parent.postMessage({ 
      type: 'SECTION_HOVER', 
      sectionId 
    }, '*');
  }, [isEditorMode, sectionId]);

  const handleMouseLeave = useCallback(() => {
    if (!isEditorMode) return;
    setIsHovered(false);
    // Notify parent that hover ended
    window.parent.postMessage({ 
      type: 'SECTION_HOVER', 
      sectionId: null 
    }, '*');
  }, [isEditorMode]);

  const handleMoveUp = useCallback(() => {
    window.parent.postMessage({ 
      type: 'SECTION_MOVE', 
      sectionId, 
      direction: 'up' 
    }, '*');
  }, [sectionId]);

  const handleMoveDown = useCallback(() => {
    window.parent.postMessage({ 
      type: 'SECTION_MOVE', 
      sectionId, 
      direction: 'down' 
    }, '*');
  }, [sectionId]);

  const handleDelete = useCallback(() => {
    window.parent.postMessage({ 
      type: 'SECTION_DELETE', 
      sectionId 
    }, '*');
  }, [sectionId]);

  // Don't add any wrapper in non-editor mode
  if (!isEditorMode) {
    return <>{children}</>;
  }

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-section-id={sectionId}
    >
      {/* Highlight border */}
      {isHovered && (
        <div 
          className="absolute inset-0 pointer-events-none z-[100]"
          style={{ 
            border: '2px solid #FF696C',
            boxShadow: '0 0 0 2px rgba(255, 105, 108, 0.2)',
          }}
        />
      )}

      {/* Floating action bar */}
      {isHovered && (
        <SectionActionBar
          onMoveUp={handleMoveUp}
          onMoveDown={handleMoveDown}
          onDelete={canDelete ? handleDelete : undefined}
        />
      )}

      {children}
    </div>
  );
}

type SectionActionBarProps = {
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete?: () => void;
};

function SectionActionBar({ onMoveUp, onMoveDown, onDelete }: SectionActionBarProps) {
  return (
    <div 
      className="absolute right-4 top-1/2 -translate-y-1/2 z-[101] flex flex-col bg-white border border-[#E5DFD1] rounded-md shadow-lg overflow-hidden"
      style={{ pointerEvents: 'auto' }}
    >
      <button
        type="button"
        onClick={onMoveUp}
        className="p-2 hover:bg-cream-100 transition-colors border-b border-[#E5DFD1]"
        title="Déplacer vers le haut"
      >
        <span 
          className="material-symbols-outlined text-[18px] text-neutral-800"
          style={{ fontFamily: 'Material Symbols Outlined' }}
        >
          keyboard_arrow_up
        </span>
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        className="p-2 hover:bg-cream-100 transition-colors border-b border-[#E5DFD1]"
        title="Déplacer vers le bas"
      >
        <span 
          className="material-symbols-outlined text-[18px] text-neutral-800"
          style={{ fontFamily: 'Material Symbols Outlined' }}
        >
          keyboard_arrow_down
        </span>
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="p-2 hover:bg-red-50 transition-colors"
          title="Supprimer la section"
        >
          <span
            className="material-symbols-outlined text-[18px] text-neutral-800 hover:text-red-500"
            style={{ fontFamily: 'Material Symbols Outlined' }}
          >
            delete
          </span>
        </button>
      )}
    </div>
  );
}

/**
 * Hook to detect if the page is loaded in editor mode (inside an iframe from the builder)
 */
export function useEditorMode(): boolean {
  const [isEditorMode, setIsEditorMode] = useState(false);

  useEffect(() => {
    // Check if we're in an iframe
    const isInIframe = window !== window.parent;

    if (!isInIframe) {
      return;
    }

    // Listen for editor mode activation from parent
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === 'EDITOR_MODE_INIT') {
        setIsEditorMode(true);
        // Send acknowledgment back to parent
        window.parent.postMessage({ type: 'EDITOR_MODE_READY' }, '*');
      }
    }

    window.addEventListener('message', handleMessage);
    
    // Request editor mode status from parent
    window.parent.postMessage({ type: 'EDITOR_MODE_CHECK' }, '*');

    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return isEditorMode;
}
