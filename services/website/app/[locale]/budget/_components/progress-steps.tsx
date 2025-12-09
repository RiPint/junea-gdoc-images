'use client';

import { ViewTransition } from 'react';
import { useTranslations } from 'next-intl';

export function ProgressSteps() {
  const t = useTranslations('guests.steps');

  // Updated status for Budget page context
  const steps = [
    { id: 'setup', label: t('setup'), status: 'completed' },
    { id: 'budget', label: t('budget'), status: 'current' }, // Budget is current
    { id: 'venue', label: t('venue'), status: 'upcoming' },
    { id: 'guest_list', label: t('guest_list'), status: 'upcoming' },
    { id: 'vendors', label: t('vendors'), status: 'upcoming' },
    { id: 'invitations', label: t('invitations'), status: 'upcoming' },
    { id: 'finalization', label: t('finalization'), status: 'upcoming' },
    { id: 'wedding_day', label: t('wedding_day'), status: 'upcoming' },
  ];

  return (
    <div className="flex items-center">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center">
          <ViewTransition name={`step-${step.id}`}>
            <div className="flex flex-col items-center gap-1">
              <div className={`
                  flex h-8 w-8 items-center justify-center rounded-full border
                  ${step.status === 'completed' ? 'bg-[linear-gradient(214.9deg,#FFE19D_21.13%,#FFFCF5_79.97%)] border-[#F0DBAC]' : ''}
                  ${step.status === 'current' ? 'bg-[#FFEDC5] border-[#F0DBAC]' : ''}
                  ${step.status === 'upcoming' ? 'bg-cream-100 border-[#E5DFD1]' : ''}
              `}>
                {step.status === 'completed' && (
                  <span className="material-symbols-outlined text-sm text-neutral-900">check_small</span>
                )}
                {step.status === 'current' && (
                  <span className="material-symbols-outlined text-sm text-neutral-900">check_small</span>
                )}
              </div>
              <span className={`text-xs font-normal ${step.status === 'upcoming' ? 'text-neutral-500' : 'text-neutral-900'}`}>
                {step.label}
              </span>
            </div>
          </ViewTransition>

          {index < steps.length - 1 && (
            <ViewTransition name={`step-connector-${index}`}>
              <div className={`mx-2 h-px w-[53px] border-t-8 ${
                steps[index + 1].status === 'upcoming' ? 'border-cream-100' : 'border-[#FFEDC5]'
              } rounded-full`} style={{ borderTopWidth: '4px' }} />
            </ViewTransition>
          )}
        </div>
      ))}
    </div>
  );
}

