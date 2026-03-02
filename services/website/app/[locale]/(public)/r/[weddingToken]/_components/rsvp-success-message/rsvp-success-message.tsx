import type { RsvpTheme } from "../../../../../(app)/(main)/rsvp/_components/rsvp-themes";

type RsvpSuccessMessageProps = {
  theme: RsvpTheme;
  isAccepted: boolean;
};

export function RsvpSuccessMessage({
  theme,
  isAccepted,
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
          Votre réponse a été envoyée
        </h3>
        <p
          className={`${theme.subtitleFont} text-sm font-normal mt-2`}
          style={{ color: theme.subtitleColor }}
        >
          Merci de votre participation
        </p>
      </div>
    </div>
  );
}
