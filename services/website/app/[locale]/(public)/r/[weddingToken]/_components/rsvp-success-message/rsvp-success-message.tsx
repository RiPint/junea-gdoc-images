"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import type { RsvpTheme } from "../../../../../(app)/rsvp/_components/rsvp-themes";

type RsvpSuccessMessageProps = {
  theme: RsvpTheme;
  isAccepted: boolean;
  onModify: () => void;
  allowPlusOne: boolean;
  weddingToken: string;
};

export function RsvpSuccessMessage({
  theme,
  isAccepted,
  onModify,
  allowPlusOne,
  weddingToken,
}: RsvpSuccessMessageProps) {
  const [showPlusOneForm, setShowPlusOneForm] = useState(false);

  const showPlusOneButton = isAccepted && allowPlusOne;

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

      {/* Add +1 Button - Only shown when accepted and allowPlusOne is true */}
      {showPlusOneButton && !showPlusOneForm && (
        <Link
          href={`/r/${weddingToken}?plusone=true`}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-white font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: theme.headingColor }}
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          Ajouter un +1
        </Link>
      )}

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
