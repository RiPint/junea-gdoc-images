'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { DEFAULT_SECTION_ORDER, type WeddingSite, type WeddingSiteStructure, type TimelineEvent, type FaqItem, type AccommodationCard, type OrderableSectionKey } from '@junea/database';
import { CoverImageEditor } from '@/components/cover-image-editor/cover-image-editor';
import { getDefaultStructure } from '@/lib/wedding-site-themes';

type WeddingSiteFormProps = {
  initialData: WeddingSite | null | undefined;
  siteExists: boolean;
  onSubmit: (data: { slug: string; structure: WeddingSiteStructure }) => void;
  onChangeDetected?: (hasChanges: boolean) => void;
  coupleName?: string;
};

function generateSlugFromName(name: string): string {
  const suffix = Math.random().toString(36).slice(2, 6);
  const base = name
    .toLowerCase()
    .replace(/&/g, '-et-')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base}-${suffix}`;
}

function getInitialStructure(site: WeddingSite | null | undefined, coupleName?: string): WeddingSiteStructure {
  const defaults = getDefaultStructure(coupleName);
  if (!site?.siteStructure) {
    return defaults;
  }
  // Merge existing structure with defaults to handle old/incomplete data
  const existing = site.siteStructure as Partial<WeddingSiteStructure>;
  return {
    sectionOrder: existing.sectionOrder ?? defaults.sectionOrder,
    navbar: { ...defaults.navbar, ...existing.navbar },
    header: { ...defaults.header, ...existing.header },
    programme: { ...defaults.programme, ...existing.programme },
    locations: {
      ...defaults.locations,
      ...existing.locations,
      ceremony: {
        ...defaults.locations.ceremony,
        ...existing.locations?.ceremony,
        city: existing.locations?.ceremony?.city ?? '',
      },
      reception: {
        ...defaults.locations.reception,
        ...existing.locations?.reception,
        city: existing.locations?.reception?.city ?? '',
      },
    },
    themeSection: { ...defaults.themeSection, ...existing.themeSection },
    gift: { ...defaults.gift, ...existing.gift },
    accommodation: { ...defaults.accommodation, ...existing.accommodation },
    faq: { ...defaults.faq, ...existing.faq },
    footer: { ...defaults.footer, ...existing.footer },
  };
}

function structuresAreEqual(a: WeddingSiteStructure, b: WeddingSiteStructure): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function WeddingSiteForm({
  initialData,
  siteExists,
  onSubmit,
  onChangeDetected,
  coupleName,
}: WeddingSiteFormProps) {
  const t = useTranslations('wedding_site');
  const defaultSlug = initialData?.slug ?? (coupleName ? generateSlugFromName(coupleName) : '');
  const [slug, setSlug] = useState(defaultSlug);
  const [structure, setStructure] = useState<WeddingSiteStructure>(() => getInitialStructure(initialData, coupleName));
  const [expandedSection, setExpandedSection] = useState<string | null>('header');

  // Track server data version for change detection and sync.
  // Uses the "adjusting state from props during render" pattern:
  // setState during render is safe when guarded by a changed-prop check.
  const [prevServerUpdatedAt, setPrevServerUpdatedAt] = useState(
    initialData?.updatedAt?.toString() ?? ''
  );
  const [initialSlug, setInitialSlug] = useState(defaultSlug);
  const [initialStructure, setInitialStructure] = useState<WeddingSiteStructure>(
    () => getInitialStructure(initialData, coupleName)
  );

  // Sync baselines when server data changes (after save or refetch).
  // Rule:
  // - If server changed a field, server wins (latest persisted change wins).
  // - If server did not change that field, keep local in-progress edits.
  // This prevents preview inline edits from being reverted by stale autosave
  // while preserving unrelated unsaved sidebar edits.
  const serverUpdatedAt = initialData?.updatedAt?.toString() ?? '';
  if (serverUpdatedAt !== prevServerUpdatedAt) {
    const newSlug = initialData?.slug ?? '';
    const newStructure = getInitialStructure(initialData, coupleName);

    const serverSlugChanged = newSlug !== initialSlug;
    const serverStructureChanged = !structuresAreEqual(newStructure, initialStructure);

    if (serverSlugChanged || slug === initialSlug) {
      setSlug(newSlug);
    }

    if (serverStructureChanged || structuresAreEqual(structure, initialStructure)) {
      setStructure(newStructure);
    }

    setPrevServerUpdatedAt(serverUpdatedAt);
    setInitialSlug(newSlug);
    setInitialStructure(newStructure);
  }

  // Detect changes and notify parent
  const hasChanges = useMemo(() => {
    return slug !== initialSlug || !structuresAreEqual(structure, initialStructure);
  }, [slug, structure, initialSlug, initialStructure]);

  useEffect(() => {
    onChangeDetected?.(hasChanges);
  }, [hasChanges, onChangeDetected]);

  // Auto-create: save immediately when arriving on the page with no existing site
  const didAutoCreate = useRef(false);
  const onSubmitRef = useRef(onSubmit);
  useEffect(() => { onSubmitRef.current = onSubmit; });

  useEffect(() => {
    if (didAutoCreate.current) return;
    if (initialData || !slug.trim()) return;
    didAutoCreate.current = true;
    const timer = setTimeout(() => {
      onSubmitRef.current({ slug, structure });
    }, 500);
    return () => clearTimeout(timer);
  }, [initialData, slug, structure]);

  // Auto-save (debounced 1.5s) — handles both create and update
  useEffect(() => {
    if (!slug.trim()) return;

    const slugChanged = slug !== initialSlug;
    const structureChanged = !structuresAreEqual(structure, initialStructure);
    if (!slugChanged && !structureChanged) return;

    const timer = setTimeout(() => {
      onSubmitRef.current({ slug, structure });
    }, 1500);

    return () => clearTimeout(timer);
  }, [slug, structure, initialSlug, initialStructure]);

  function updateStructure<K extends keyof WeddingSiteStructure>(
    section: K,
    data: Partial<WeddingSiteStructure[K]>
  ) {
    setStructure(prev => {
      const updated = {
        ...prev,
        [section]: { ...prev[section], ...data },
      };

      // Sync sectionOrder when toggling enabled
      if ('enabled' in data) {
        const sectionKey = section as OrderableSectionKey;
        const order = [...(prev.sectionOrder ?? DEFAULT_SECTION_ORDER)];
        if (data.enabled && !order.includes(sectionKey)) {
          if (sectionKey === 'header') {
            order.unshift(sectionKey);
          } else {
            // Insert before footer
            const footerIndex = order.indexOf('footer');
            if (footerIndex !== -1) {
              order.splice(footerIndex, 0, sectionKey);
            } else {
              order.push(sectionKey);
            }
          }
        } else if (!data.enabled) {
          const idx = order.indexOf(sectionKey);
          if (idx !== -1) order.splice(idx, 1);
        }
        updated.sectionOrder = order;
      }

      return updated;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ slug, structure });
  }

  function toggleSection(sectionName: string) {
    setExpandedSection(prev => prev === sectionName ? null : sectionName);
  }

  return (
    <form 
      id="wedding-site-form"
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 w-full"
    >
      {/* Slug field */}
      <div className="flex flex-col p-2 border border-[#E5DFD1] rounded-[12px]">
        <label className="text-[12px] leading-[150%] tracking-[-0.02em] text-black/40 mb-1">
          URL Slug
        </label>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
          placeholder="my-wedding"
          required
          className="px-2.5 py-2 text-[12px] leading-[150%] tracking-[-0.02em] text-neutral-800 bg-white/60 border border-[#E5DFD1] rounded-[12px] placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
        />
        {siteExists && (
          <span className="text-[10px] text-neutral-400 mt-1">/wedding/{slug}</span>
        )}
      </div>

      {/* Header Section — always enabled, cannot be toggled */}
      <ExpandableSection
        label={t('header.title')}
        enabled={structure.header.enabled}
        locked
        isExpanded={expandedSection === 'header'}
        onExpand={() => toggleSection('header')}
      >
        <FormField
          label="Titre principal"
          value={structure.header.title}
          onChange={(title) => updateStructure('header', { title })}
          placeholder="Léa & Yohan se disent oui !"
        />
        <FormField
          label="Sous-titre"
          value={structure.header.subtitle}
          onChange={(subtitle) => updateStructure('header', { subtitle })}
          placeholder="Le 12 juillet 2025, Mas du Gret"
        />
        <FormField
          label="Date limite RSVP"
          value={structure.header.rsvpDeadline}
          onChange={(rsvpDeadline) => updateStructure('header', { rsvpDeadline })}
          placeholder="Merci de confirmer avant le 12 mars 2025"
        />
        <FormField
          label="Texte bouton"
          value={structure.header.rsvpButtonText}
          onChange={(rsvpButtonText) => updateStructure('header', { rsvpButtonText })}
          placeholder="Je confirme ma venue"
        />
        <CoverImageEditor
          coverImage={structure.header.coverImage}
          height={structure.header.coverImageHeight}
          position={structure.header.coverImagePosition}
          onImageChange={(img) => updateStructure('header', { coverImage: img })}
          onHeightChange={(h) => updateStructure('header', { coverImageHeight: h })}
          onPositionChange={(p) => updateStructure('header', { coverImagePosition: p })}
          labels={{
            title: 'Image de couverture',
            placeholder: 'Cliquez pour choisir une image',
            help: 'Choisissez une photo pour illustrer l\u2019en-tête de votre site.',
          }}
        />
      </ExpandableSection>

      {/* Programme Section */}
      <ExpandableSection
        label="Programme"
        enabled={structure.programme.enabled}
        onToggle={(enabled) => updateStructure('programme', { enabled })}
        isExpanded={expandedSection === 'programme'}
        onExpand={() => toggleSection('programme')}
      >
        <FormField
          label="Titre"
          value={structure.programme.title}
          onChange={(title) => updateStructure('programme', { title })}
          placeholder="Découvrez le programme du Mariage"
        />
        <EventsEditor
          events={structure.programme.events}
          onChange={(events) => updateStructure('programme', { events })}
        />
      </ExpandableSection>

      {/* Locations Section */}
      <ExpandableSection
        label="Lieu & Accès"
        enabled={structure.locations.enabled}
        onToggle={(enabled) => updateStructure('locations', { enabled })}
        isExpanded={expandedSection === 'locations'}
        onExpand={() => toggleSection('locations')}
      >
        <FormField
          label="Titre"
          value={structure.locations.title}
          onChange={(title) => updateStructure('locations', { title })}
          placeholder="Retrouvez toutes les informations"
        />
        <LocationEditor
          title="Cérémonie"
          location={structure.locations.ceremony}
          onChange={(ceremony) => updateStructure('locations', { 
            ceremony: { ...structure.locations.ceremony, ...ceremony } 
          })}
        />
        <LocationEditor
          title="Réception"
          location={structure.locations.reception}
          onChange={(reception) => updateStructure('locations', { 
            reception: { ...structure.locations.reception, ...reception } 
          })}
        />
      </ExpandableSection>

      {/* Theme Section */}
      <ExpandableSection
        label="Thème"
        enabled={structure.themeSection.enabled}
        onToggle={(enabled) => updateStructure('themeSection', { enabled })}
        isExpanded={expandedSection === 'themeSection'}
        onExpand={() => toggleSection('themeSection')}
      >
        <FormField
          label="Titre"
          value={structure.themeSection.title}
          onChange={(title) => updateStructure('themeSection', { title })}
          placeholder="Des couleurs joyeuses..."
        />
        <TextareaField
          label="Description"
          value={structure.themeSection.description}
          onChange={(description) => updateStructure('themeSection', { description })}
        />
      </ExpandableSection>

      {/* Gift Section */}
      <ExpandableSection
        label="Liste de mariage"
        enabled={structure.gift.enabled}
        onToggle={(enabled) => updateStructure('gift', { enabled })}
        isExpanded={expandedSection === 'gift'}
        onExpand={() => toggleSection('gift')}
      >
        <FormField
          label="Titre"
          value={structure.gift.title}
          onChange={(title) => updateStructure('gift', { title })}
          placeholder="Votre présence est le plus beau cadeau"
        />
        <TextareaField
          label="Description"
          value={structure.gift.description}
          onChange={(description) => updateStructure('gift', { description })}
        />
        <FormField
          label="Texte bouton"
          value={structure.gift.buttonText}
          onChange={(buttonText) => updateStructure('gift', { buttonText })}
        />
        <ImageField
          label="Image"
          value={structure.gift.imageUrl || ''}
          onChange={(imageUrl) => updateStructure('gift', { imageUrl: imageUrl || null })}
        />
      </ExpandableSection>

      {/* Accommodation Section */}
      <ExpandableSection
        label="Hébergement"
        enabled={structure.accommodation.enabled}
        onToggle={(enabled) => updateStructure('accommodation', { enabled })}
        isExpanded={expandedSection === 'accommodation'}
        onExpand={() => toggleSection('accommodation')}
      >
        <FormField
          label="Titre"
          value={structure.accommodation.title}
          onChange={(title) => updateStructure('accommodation', { title })}
          placeholder="Où dormir à proximité"
        />
        <AccommodationEditor
          cards={structure.accommodation.cards}
          onChange={(cards) => updateStructure('accommodation', { cards })}
        />
      </ExpandableSection>

      {/* FAQ Section */}
      <ExpandableSection
        label="FAQ"
        enabled={structure.faq.enabled}
        onToggle={(enabled) => updateStructure('faq', { enabled })}
        isExpanded={expandedSection === 'faq'}
        onExpand={() => toggleSection('faq')}
      >
        <FormField
          label="Titre"
          value={structure.faq.title}
          onChange={(title) => updateStructure('faq', { title })}
          placeholder="Quelques infos en plus"
        />
        <FaqEditor
          items={structure.faq.items}
          onChange={(items) => updateStructure('faq', { items })}
        />
      </ExpandableSection>

    </form>
  );
}

// ============ Sub-components ============

type ExpandableSectionProps = {
  label: string;
  enabled: boolean;
  onToggle?: (enabled: boolean) => void;
  locked?: boolean;
  isExpanded: boolean;
  onExpand: () => void;
  children: React.ReactNode;
};

function ExpandableSection({ label, enabled, onToggle, locked, isExpanded, onExpand, children }: ExpandableSectionProps) {
  return (
    <div className="flex flex-col border border-[#E5DFD1] rounded-[12px] overflow-hidden">
      <div className="flex items-center justify-between p-2">
        <button
          type="button"
          onClick={onExpand}
          className="flex items-center gap-2 flex-1"
        >
          <span className={`material-symbols-outlined text-[18px] text-neutral-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
            chevron_right
          </span>
          <span className={`text-[14px] font-medium leading-[150%] tracking-[-0.02em] ${enabled ? 'text-black' : 'text-neutral-400'}`}>
            {label}
          </span>
        </button>
        {!locked && onToggle && <SectionToggle enabled={enabled} onToggle={onToggle} />}
      </div>
      {isExpanded && enabled && (
        <div className="flex flex-col gap-3 px-2 pb-2 border-t border-[#E5DFD1] pt-2">
          {children}
        </div>
      )}
    </div>
  );
}

type FormFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

function FormField({ label, value, onChange, placeholder }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] leading-[150%] tracking-[-0.02em] text-black/40">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="px-2.5 py-1.5 text-[12px] text-neutral-800 bg-white/60 border border-[#E5DFD1] rounded-[8px] placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
      />
    </div>
  );
}

type TextareaFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function TextareaField({ label, value, onChange }: TextareaFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] leading-[150%] tracking-[-0.02em] text-black/40">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="px-2.5 py-1.5 text-[12px] text-neutral-800 bg-white/60 border border-[#E5DFD1] rounded-[8px] placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400 resize-none"
      />
    </div>
  );
}

type ImageFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function ImageField({ label, value, onChange }: ImageFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] leading-[150%] tracking-[-0.02em] text-black/40">{label}</label>
      {value ? (
        <div className="relative h-[80px] rounded-[8px] overflow-hidden group">
          <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${value})` }} />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-1 right-1 p-0.5 bg-black/50 rounded-full opacity-0 group-hover:opacity-100"
            title="Remove"
          >
            <span className="material-symbols-outlined text-white text-[14px]">close</span>
          </button>
        </div>
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          className="px-2.5 py-1.5 text-[12px] text-neutral-800 bg-white/60 border border-[#E5DFD1] rounded-[8px] placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
        />
      )}
    </div>
  );
}

type LocationEditorProps = {
  title: string;
  location: { label: string; address: string; city: string; mapsUrl: string | null };
  onChange: (data: Partial<{ label: string; address: string; city: string; mapsUrl: string | null }>) => void;
};

function LocationEditor({ title, location, onChange }: LocationEditorProps) {
  return (
    <div className="mt-2 p-2 bg-cream-50 rounded-[8px]">
      <span className="text-[11px] font-medium text-black/60 uppercase">{title}</span>
      <div className="flex flex-col gap-2 mt-2">
        <input
          type="text"
          value={location.label}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="Nom du lieu (ex: Mairie de Cannes)"
          className="px-2 py-1.5 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px] placeholder:text-neutral-400"
        />
        <input
          type="text"
          value={location.address}
          onChange={(e) => onChange({ address: e.target.value })}
          placeholder="Adresse (ex: 1 Place Bernard Cornut Gentille)"
          className="px-2 py-1.5 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px] placeholder:text-neutral-400"
        />
        <input
          type="text"
          value={location.city}
          onChange={(e) => onChange({ city: e.target.value })}
          placeholder="Ville (ex: 06400 Cannes)"
          className="px-2 py-1.5 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px] placeholder:text-neutral-400"
        />
      </div>
    </div>
  );
}

type EventsEditorProps = {
  events: TimelineEvent[];
  onChange: (events: TimelineEvent[]) => void;
};

function EventsEditor({ events, onChange }: EventsEditorProps) {
  function updateEvent(index: number, data: Partial<TimelineEvent>) {
    const updated = [...events];
    updated[index] = { ...updated[index], ...data };
    onChange(updated);
  }

  function addEvent() {
    onChange([...events, { time: '', title: '', description: '' }]);
  }

  function removeEvent(index: number) {
    onChange(events.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] font-medium text-black/60 uppercase">Événements</span>
      {events.map((event, index) => (
        <div key={index} className="flex flex-col gap-1 p-2 bg-cream-50 rounded-[8px]">
          <div className="flex gap-2">
            <input
              type="text"
              value={event.time}
              onChange={(e) => updateEvent(index, { time: e.target.value })}
              placeholder="14h00"
              className="w-16 px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px]"
            />
            <input
              type="text"
              value={event.title}
              onChange={(e) => updateEvent(index, { title: e.target.value })}
              placeholder="Cérémonie"
              className="flex-1 px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px]"
            />
            <button type="button" onClick={() => removeEvent(index)} className="text-neutral-400 hover:text-red-500">
              <span className="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
          <textarea
            value={event.description}
            onChange={(e) => updateEvent(index, { description: e.target.value })}
            placeholder="Description..."
            className="px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px] resize-none"
            rows={2}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addEvent}
        className="flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-700"
      >
        <span className="material-symbols-outlined text-[14px]">add</span>
        Ajouter un événement
      </button>
    </div>
  );
}

type FaqEditorProps = {
  items: FaqItem[];
  onChange: (items: FaqItem[]) => void;
};

function FaqEditor({ items, onChange }: FaqEditorProps) {
  function updateItem(index: number, data: Partial<FaqItem>) {
    const updated = [...items];
    updated[index] = { ...updated[index], ...data };
    onChange(updated);
  }

  function addItem() {
    onChange([...items, { question: '', answer: '' }]);
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] font-medium text-black/60 uppercase">Questions</span>
      {items.map((item, index) => (
        <div key={index} className="flex flex-col gap-1 p-2 bg-cream-50 rounded-[8px]">
          <div className="flex gap-2">
            <input
              type="text"
              value={item.question}
              onChange={(e) => updateItem(index, { question: e.target.value })}
              placeholder="Question"
              className="flex-1 px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px]"
            />
            <button type="button" onClick={() => removeItem(index)} className="text-neutral-400 hover:text-red-500">
              <span className="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
          <textarea
            value={item.answer}
            onChange={(e) => updateItem(index, { answer: e.target.value })}
            placeholder="Réponse..."
            className="px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px] resize-none"
            rows={2}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addItem}
        className="flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-700"
      >
        <span className="material-symbols-outlined text-[14px]">add</span>
        Ajouter une question
      </button>
    </div>
  );
}

type AccommodationEditorProps = {
  cards: AccommodationCard[];
  onChange: (cards: AccommodationCard[]) => void;
};

function AccommodationEditor({ cards, onChange }: AccommodationEditorProps) {
  function updateCard(index: number, data: Partial<AccommodationCard>) {
    const updated = [...cards];
    updated[index] = { ...updated[index], ...data };
    onChange(updated);
  }

  function addCard() {
    onChange([...cards, { name: '', subtitle: '', imageUrl: null, bookingUrl: null }]);
  }

  function removeCard(index: number) {
    onChange(cards.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] font-medium text-black/60 uppercase">Hébergements</span>
      {cards.map((card, index) => (
        <div key={index} className="flex flex-col gap-1 p-2 bg-cream-50 rounded-[8px]">
          <div className="flex gap-2">
            <input
              type="text"
              value={card.name}
              onChange={(e) => updateCard(index, { name: e.target.value })}
              placeholder="Nom"
              className="flex-1 px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px]"
            />
            <button type="button" onClick={() => removeCard(index)} className="text-neutral-400 hover:text-red-500">
              <span className="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
          <input
            type="text"
            value={card.subtitle}
            onChange={(e) => updateCard(index, { subtitle: e.target.value })}
            placeholder="Sous-titre"
            className="px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px]"
          />
          <input
            type="text"
            value={card.imageUrl || ''}
            onChange={(e) => updateCard(index, { imageUrl: e.target.value || null })}
            placeholder="URL image"
            className="px-2 py-1 text-[11px] bg-white border border-[#E5DFD1] rounded-[6px]"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addCard}
        className="flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-700"
      >
        <span className="material-symbols-outlined text-[14px]">add</span>
        Ajouter un hébergement
      </button>
    </div>
  );
}

type SectionToggleProps = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
};

function SectionToggle({ enabled, onToggle }: SectionToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(!enabled)}
      className={`relative w-[26px] h-[15px] rounded-full border transition-colors ${
        enabled ? 'bg-neutral-800 border-neutral-800' : 'bg-cream-50 border-[#ACA38D]'
      }`}
      title={enabled ? 'Désactiver' : 'Activer'}
    >
      <span className={`absolute top-[1px] w-3 h-3 rounded-full transition-all ${
        enabled ? 'right-[2px] bg-cream-50' : 'left-[2px] bg-[#ACA38D]'
      }`} />
    </button>
  );
}
