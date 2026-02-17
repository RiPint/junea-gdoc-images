'use client';

import type { ReactNode } from 'react';

type BuilderLayoutProps = {
  title: string;
  subtitle?: string;
  isSaving?: boolean;
  savingLabel?: string;
  controls?: ReactNode;
  sidebar?: ReactNode;
  mainClassName?: string;
  children: ReactNode;
};

export function BuilderLayout({
  title,
  subtitle,
  isSaving,
  savingLabel = 'Sauvegarde...',
  controls,
  sidebar,
  mainClassName,
  children,
}: BuilderLayoutProps) {
  return (
    <div className="flex flex-col flex-1 px-8 pt-6">
      {/* Section Header */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
              {title}
            </h2>
            {isSaving && (
              <span className="text-xs text-neutral-500 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
                {savingLabel}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-neutral-900 tracking-[-0.02em] uppercase">{subtitle}</p>
          )}
        </div>
        {controls && <div className="relative flex items-center gap-3">{controls}</div>}
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#E5DFD1] mb-6" />

      {/* Main Content */}
      <div className={`flex flex-1 gap-0 overflow-hidden ${mainClassName ?? ''}`}>
        <div className="flex-1 overflow-y-auto">{children}</div>
        {sidebar}
      </div>
    </div>
  );
}
