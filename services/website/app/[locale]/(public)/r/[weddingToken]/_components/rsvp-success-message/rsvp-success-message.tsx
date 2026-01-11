"use client";

import type { RsvpTheme } from "../../../../../(app)/rsvp/_components/rsvp-themes";

type RsvpSuccessMessageProps = {
  theme: RsvpTheme;
  isAccepted: boolean;
  onModify: () => void;
};

export function RsvpSuccessMessage({
  theme,
  isAccepted,
  onModify,
}: RsvpSuccessMessageProps) {
  return (
    <div className="w-full text-center flex flex-col items-center gap-6">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center"
        style={{ backgroundColor: `${theme.headingColor}20` }}
      >
        <span
          className="material-symbols-outlined text-4xl"
          style={{ color: theme.headingColor }}
        >
          {isAccepted ? "celebration" : "check_circle"}
        </span>
      </div>

      <div>
        <h3
          className={`${theme.headingFont} text-2xl font-normal leading-[130%] tracking-[-0.02em]`}
          style={{ color: theme.headingColor }}
        >
          {isAccepted ? "Merci pour votre confirmation !" : "Merci pour votre réponse"}
        </h3>
        <p
          className={`${theme.subtitleFont} text-sm font-normal mt-2`}
          style={{ color: theme.subtitleColor }}
        >
          {isAccepted
            ? "Nous avons hâte de vous voir !"
            : "Nous comprenons et vous souhaitons une belle journée."}
        </p>
      </div>

      <button
        onClick={onModify}
        className={`px-4 py-2 border rounded-xl text-sm font-medium transition-opacity hover:opacity-80 ${theme.inputBackground} ${theme.inputBorder}`}
        style={{ color: theme.headingColor }}
      >
        Modifier ma réponse
      </button>
    </div>
  );
}
