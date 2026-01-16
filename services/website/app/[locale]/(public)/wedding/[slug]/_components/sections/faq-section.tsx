'use client';

import { useState } from 'react';
import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure, FaqItem } from '@junea/database';

type FaqSectionProps = {
  config: WeddingSiteStructure['faq'];
  theme: ThemeConfig;
};

export function FaqSection({ config, theme }: FaqSectionProps) {
  const items = config.items || [];

  return (
    <section
      id="faq"
      className="w-full px-16 py-28 flex flex-col items-center gap-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1280px] flex gap-20">
        {/* Left Column - Title */}
        <div className="w-[500px] shrink-0 flex flex-col gap-4">
          <span
            className="text-base font-medium uppercase"
            style={{ 
              fontFamily: theme.fonts.tagline,
              color: theme.colors.text,
            }}
          >
            {config.tagline}
          </span>
          <h2
            className="text-5xl leading-[120%] tracking-tight"
            style={{ 
              fontFamily: theme.fonts.heading,
              color: theme.colors.text,
              letterSpacing: '-0.03em',
            }}
          >
            {config.title}
          </h2>
          {config.description && (
            <p
              className="text-base leading-[150%] uppercase tracking-tight"
              style={{ 
                fontFamily: theme.fonts.body,
                color: theme.colors.text,
                letterSpacing: '-0.03em',
              }}
            >
              {config.description}
            </p>
          )}
        </div>

        {/* Right Column - Accordion */}
        <div 
          className="flex-1 flex flex-col border-b"
          style={{ borderColor: theme.colors.text }}
        >
          {items.map((item, index) => (
            <FaqAccordionItem 
              key={index} 
              item={item} 
              theme={theme}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

type FaqAccordionItemProps = {
  item: FaqItem;
  theme: ThemeConfig;
};

function FaqAccordionItem({ item, theme }: FaqAccordionItemProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex flex-col">
      {/* Question */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-5 border-t"
        style={{ borderColor: theme.colors.text }}
      >
        <h3
          className="text-3xl leading-[130%] text-left"
          style={{ 
            fontFamily: theme.fonts.heading,
            color: theme.colors.text,
          }}
        >
          {item.question}
        </h3>
        <span 
          className="material-symbols-outlined text-3xl transition-transform"
          style={{ 
            color: theme.colors.text,
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        >
          keyboard_arrow_up
        </span>
      </button>

      {/* Answer */}
      {isOpen && (
        <div className="pb-6">
          <p
            className="text-base leading-[150%] uppercase tracking-tight"
            style={{ 
              fontFamily: theme.fonts.body,
              color: theme.colors.text,
              letterSpacing: '-0.03em',
            }}
          >
            {item.answer}
          </p>
        </div>
      )}
    </div>
  );
}
