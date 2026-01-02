'use client';

import { ViewTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { AuthControls } from '../../_components/auth-controls/auth-controls';

type Step = {
  label: string;
  completed: boolean;
  active: boolean;
};

function ProgressStepper() {
  const t = useTranslations('guests.steps');
  
  const steps: Step[] = [
    { label: t('setup'), completed: true, active: false },
    { label: t('budget'), completed: true, active: false },
    { label: t('venue'), completed: true, active: false },
    { label: t('guest_list'), completed: true, active: true },
    { label: t('vendors'), completed: false, active: false },
    { label: t('invitations'), completed: false, active: false },
    { label: t('finalization'), completed: false, active: false },
    { label: t('wedding_day'), completed: false, active: false },
  ];

  return (
    <div className="flex items-start justify-center">
      {steps.map((step, index) => (
        <div key={step.label} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div
              className={`flex items-center justify-center rounded-full border ${
                step.active
                  ? "h-[38px] w-[38px] border-[#F0DBAC] bg-[#FFEDC5]"
                  : step.completed
                    ? "h-8 w-8 border-[#F0DBAC] bg-gradient-to-br from-[#FFE19D] to-cream-50"
                    : "h-8 w-8 border-[#E5DFD1] bg-cream-100"
              }`}
            >
              {step.completed && (
                <span className="material-symbols-outlined text-lg text-neutral-700">
                  check
                </span>
              )}
            </div>
            <span
              className={`w-[58px] text-center text-xs leading-[150%] tracking-[-0.02em] ${
                step.active
                  ? "text-neutral-800"
                  : step.completed
                    ? "text-neutral-400"
                    : "text-neutral-400"
              }`}
            >
              {step.label}
            </span>
          </div>

          {index < steps.length - 1 && (
            <div
              className={`mb-5 h-2 w-[53px] ${
                steps[index + 1].completed || step.active
                  ? "bg-[#FFEDC5]"
                  : "bg-cream-100"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export function PageHeader() {
  const t = useTranslations('common');
  const { data: session } = useSession();

  const userName = session?.user?.name || 'Guest';

  return (
    <div className="flex flex-col gap-6 rounded-2xl bg-[#FFFCF5] p-6">
      {/* Top Row - Greeting and Actions */}
      <div className="flex items-center justify-between">
        <ViewTransition name="header-greeting">
          <h1 className="font-heading text-[40px] font-medium leading-[120%] tracking-[-0.03em] text-neutral-400">
            {t('greeting')}, <span className="text-neutral-800">{userName}</span>
          </h1>
        </ViewTransition>

        <div className="flex items-center gap-7">
          <div className="flex items-center gap-3.5">
            <ViewTransition name="header-chat">
              <button 
                className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100" 
                title="Messages"
              >
                <span className="material-symbols-outlined text-2xl text-neutral-700">chat_bubble</span>
              </button>
            </ViewTransition>
            <ViewTransition name="header-notifications">
              <div className="relative">
                <button 
                  className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100" 
                  title="Notifications"
                >
                  <span className="material-symbols-outlined text-2xl text-neutral-700">notifications</span>
                </button>
                <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF8183] px-1 text-sm font-medium text-cream-50">
                  2
                </span>
              </div>
            </ViewTransition>
          </div>
          <ViewTransition name="header-avatar">
            <AuthControls />
          </ViewTransition>
        </div>
      </div>

      {/* Progress Stepper */}
      <ProgressStepper />
    </div>
  );
}
