'use client';

import { useState, useRef, useEffect } from 'react';

type AddSectionDropdownProps = {
  onAddSection: (sectionType: string) => void;
};

type SectionOption = {
  id: string;
  label: string;
  description: string;
  icon: string;
};

const SECTION_OPTIONS: SectionOption[] = [
  {
    id: 'header',
    label: 'En tête du site',
    description: 'Image de couverture et titre',
    icon: 'image',
  },
  {
    id: 'programme',
    label: 'Programme',
    description: 'Timeline des événements',
    icon: 'schedule',
  },
  {
    id: 'locations',
    label: 'Lieux & Accès',
    description: 'Cérémonie et réception',
    icon: 'location_on',
  },
  {
    id: 'gift',
    label: 'Cadeau',
    description: 'Cagnotte et liste de mariage',
    icon: 'card_giftcard',
  },
  {
    id: 'theme',
    label: 'Thèmes',
    description: 'Dress code et couleurs',
    icon: 'palette',
  },
  {
    id: 'accommodation',
    label: 'Hébergements',
    description: 'Hôtels à proximité',
    icon: 'hotel',
  },
  {
    id: 'faq',
    label: 'FAQ',
    description: 'Questions fréquentes',
    icon: 'help_outline',
  },
];

export function AddSectionDropdown({ onAddSection }: AddSectionDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(sectionId: string) {
    onAddSection(sectionId);
    setIsOpen(false);
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Add Section Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-[#FF696C] hover:bg-[#FF5558] text-white text-sm font-medium rounded-full shadow-medium transition-colors"
      >
        <span className="material-symbols-outlined text-[18px]">add</span>
        Ajouter une section
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[212px] bg-cream-50 border border-[#E9E4D8] rounded-[10px] shadow-medium overflow-hidden">
          {/* Header */}
          <div className="px-3 py-2 bg-[#F5F2EB] border-b border-[#E9E4D8]">
            <span className="text-xs text-black/40">Ajouter un section</span>
          </div>

          {/* Section List */}
          <div className="max-h-[300px] overflow-y-auto">
            {SECTION_OPTIONS.map((section) => (
              <SectionPreviewItem
                key={section.id}
                section={section}
                onSelect={() => handleSelect(section.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

type SectionPreviewItemProps = {
  section: SectionOption;
  onSelect: () => void;
};

function SectionPreviewItem({ section, onSelect }: SectionPreviewItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full px-3 py-3 hover:bg-cream-100 transition-colors text-left group"
    >
      <div className="flex items-start gap-2">
        <div className="w-6 h-6 rounded-md bg-cream-100 group-hover:bg-cream-50 flex items-center justify-center flex-shrink-0">
          <span className="material-symbols-outlined text-[16px] text-neutral-600">
            {section.icon}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-black/60 leading-tight truncate">
            {section.label}
          </p>
          <p className="text-[10px] text-black/40 leading-tight truncate mt-0.5">
            {section.description}
          </p>
        </div>
      </div>

      {/* Mini Preview */}
      <div className="mt-2 p-2 bg-cream-50 border border-[#E5DFD1] rounded-md">
        <SectionMiniPreview sectionId={section.id} />
      </div>
    </button>
  );
}

type SectionMiniPreviewProps = {
  sectionId: string;
};

function SectionMiniPreview({ sectionId }: SectionMiniPreviewProps) {
  // Simple visual previews for each section type
  switch (sectionId) {
    case 'header':
      return (
        <div className="h-16 bg-gradient-to-b from-neutral-200 to-neutral-100 rounded flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-1.5 bg-neutral-400 rounded mx-auto mb-1" />
            <div className="w-10 h-1 bg-neutral-300 rounded mx-auto" />
          </div>
        </div>
      );
    case 'programme':
      return (
        <div className="flex gap-1 items-start">
          <div className="w-6 text-[8px] text-neutral-500">14h00</div>
          <div className="flex-1">
            <div className="w-full h-1.5 bg-neutral-300 rounded mb-1" />
            <div className="w-3/4 h-1 bg-neutral-200 rounded" />
          </div>
        </div>
      );
    case 'locations':
      return (
        <div className="flex gap-2">
          <div className="w-8 h-8 bg-neutral-200 rounded" />
          <div className="flex-1">
            <div className="w-full h-1.5 bg-neutral-300 rounded mb-1" />
            <div className="w-2/3 h-1 bg-neutral-200 rounded" />
          </div>
        </div>
      );
    default:
      return (
        <div className="h-8 flex items-center justify-center">
          <div className="w-16 h-1.5 bg-neutral-200 rounded" />
        </div>
      );
  }
}
