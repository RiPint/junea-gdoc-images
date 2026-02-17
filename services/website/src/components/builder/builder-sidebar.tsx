'use client';

import { useRef, useLayoutEffect, useState, type ReactNode } from 'react';

export type BuilderSidebarTab = {
  id: string;
  label: string;
  icon: string;
  content: ReactNode;
};

type BuilderSidebarProps = {
  tabs: BuilderSidebarTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
};

export function BuilderSidebar({ tabs, activeTab, onTabChange }: BuilderSidebarProps) {
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const el = tabRefs.current.get(activeTab);
    if (el) {
      const parent = el.parentElement;
      if (parent) {
        const parentRect = parent.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        setIndicator({
          left: elRect.left - parentRect.left,
          width: elRect.width,
        });
      }
    }
  }, [activeTab]);

  const activeContent = tabs.find((t) => t.id === activeTab)?.content;

  return (
    <div className="w-[314px] h-full bg-cream-50 border-l border-[#E5DFD1] flex flex-col">
      {/* Tabs Header */}
      <div className="relative">
        <div className="flex items-center justify-between px-5 py-3.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              ref={(el) => {
                if (el) tabRefs.current.set(tab.id, el);
              }}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-1 text-sm font-medium transition-colors ${
                activeTab === tab.id ? 'text-neutral-800' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
        {/* Baseline */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#E5DFD1]" />
        {/* Active indicator */}
        <div
          className="absolute bottom-0 h-[2px] bg-[#FF696C] transition-all duration-200"
          style={{ left: indicator.left, width: indicator.width }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">{activeContent}</div>
    </div>
  );
}
