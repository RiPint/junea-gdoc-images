"use client";

import { useEffect, useState } from "react";

type CountdownUnit = {
  value: number;
  label: string;
};

function CountdownTimer({ targetDate }: { targetDate: Date }) {
  const [countdown, setCountdown] = useState<CountdownUnit[]>([
    { value: 0, label: "JOURS" },
    { value: 0, label: "HEURES" },
    { value: 0, label: "MINUTES" },
    { value: 0, label: "SECONDES" },
  ]);

  useEffect(() => {
    function calculateCountdown() {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        return [
          { value: 0, label: "JOURS" },
          { value: 0, label: "HEURES" },
          { value: 0, label: "MINUTES" },
          { value: 0, label: "SECONDES" },
        ];
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      return [
        { value: days, label: "JOURS" },
        { value: hours, label: "HEURES" },
        { value: minutes, label: "MINUTES" },
        { value: seconds, label: "SECONDES" },
      ];
    }

    setCountdown(calculateCountdown());

    const interval = setInterval(() => {
      setCountdown(calculateCountdown());
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-cream-100 px-3 py-2">
      {/* Gradient blurs */}
      <div className="absolute -left-4 top-3 h-[135px] w-[135px] rounded-full bg-[#FF450D] opacity-60 blur-[56px]" />
      <div className="absolute left-[154px] -top-[60px] h-[109px] w-[174px] rounded-full bg-[#FFCE60] opacity-70 blur-[45px]" />
      <div className="absolute right-0 -top-4 h-[109px] w-[174px] rounded-full bg-[#FFCE60] opacity-70 blur-[45px]" />

      <div className="relative flex items-center justify-center gap-1.5">
        {countdown.map((unit, index) => (
          <div key={unit.label} className="flex items-center gap-1.5">
            <div className="flex flex-col items-center">
              <div className="flex h-[33px] items-center justify-center rounded-lg bg-cream-50/70 px-3 mix-blend-overlay">
                <span className="text-base font-bold tracking-[-0.02em] text-neutral-700">
                  {unit.value}
                </span>
              </div>
              <span className="mt-0.5 text-[11px] font-medium tracking-[-0.02em] text-cream-50">
                {unit.label}
              </span>
            </div>
            {index < countdown.length - 1 && (
              <div className="mb-4 h-[39px] w-0 border-l-2 border-dashed border-cream-50/70" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

type DashboardHeaderProps = {
  coupleName: string;
  weddingDate: Date;
  location: string;
};

export function DashboardHeader({
  coupleName,
  weddingDate,
  location,
}: DashboardHeaderProps) {
  const formattedDate = weddingDate.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-6 rounded-2xl bg-cream-50 p-6">
      {/* Top Row - Greeting and Actions */}
      <div className="flex items-center justify-between">
        <h2 className="text-[40px] font-medium leading-[120%] tracking-[-0.03em]">
          <span className="text-neutral-400">Bonjour,</span>{" "}
          <span className="text-neutral-700">{coupleName}</span>
        </h2>

        <div className="flex items-center gap-7">
          {/* Chat and Notifications */}
          <div className="flex items-center gap-3.5">
            <button
              className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100"
              title="Messages"
            >
              <span className="material-symbols-outlined text-2xl text-neutral-700">
                chat_bubble
              </span>
            </button>

            <div className="relative">
              <button
                className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100"
                title="Notifications"
              >
                <span className="material-symbols-outlined text-2xl text-neutral-700">
                  notifications
                </span>
              </button>
              <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF8183] px-1 text-sm font-medium text-cream-50">
                2
              </span>
            </div>
          </div>

          {/* User Avatar */}
          <div className="h-[53px] w-[53px] overflow-hidden rounded-full">
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200 to-amber-400 text-lg font-medium text-neutral-700">
              YL
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row - Date, Location, Countdown */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-0.5">
            <span className="material-symbols-outlined text-lg text-neutral-700">
              calendar_today
            </span>
            <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
              {formattedDate}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-0.5">
            <span className="material-symbols-outlined text-lg text-neutral-700">
              location_on
            </span>
            <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
              {location}
            </span>
          </div>
        </div>

        <CountdownTimer targetDate={weddingDate} />
      </div>

      {/* Progress Stepper */}
      <ProgressStepper />
    </div>
  );
}

type Step = {
  label: string;
  completed: boolean;
  active: boolean;
};

const steps: Step[] = [
  { label: "Setup", completed: true, active: false },
  { label: "Budget", completed: true, active: false },
  { label: "Lieu", completed: true, active: false },
  { label: "Liste invités", completed: true, active: true },
  { label: "Prestataires", completed: false, active: false },
  { label: "Invitations", completed: false, active: false },
  { label: "Finalisation", completed: false, active: false },
  { label: "Jour J", completed: false, active: false },
];

function ProgressStepper() {
  return (
    <div className="flex items-start justify-center">
      {steps.map((step, index) => (
        <div key={step.label} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div
              className={`flex items-center justify-center rounded-full border ${
                step.active
                  ? "h-[38px] w-[38px] border-cream-100 bg-cream-100"
                  : step.completed
                    ? "h-8 w-8 border-[#F0DBAC] bg-gradient-to-br from-[#FFE19D] to-cream-50"
                    : "h-8 w-8 border-[#E5DFD1] bg-cream-100"
              }`}
            >
              {step.completed && !step.active && (
                <span className="material-symbols-outlined text-lg text-neutral-700">
                  check
                </span>
              )}
            </div>
            <span
              className={`text-center text-xs tracking-[-0.02em] ${
                step.active
                  ? "text-neutral-700"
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

