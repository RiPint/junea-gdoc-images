import { Link } from "@/i18n/routing";

const steps = [
  {
    number: "1",
    title: "Créez votre compte",
    description:
      "Inscrivez-vous gratuitement en quelques secondes et accédez à votre espace mariage personnalisé.",
  },
  {
    number: "2",
    title: "Configurez votre mariage",
    description:
      "Ajoutez vos invités, définissez votre budget et personnalisez votre site de mariage à votre image.",
  },
  {
    number: "3",
    title: "Profitez de votre journée",
    description:
      "Tout est organisé, il ne vous reste plus qu'à profiter du plus beau jour de votre vie.",
  },
];

export function LandingSteps() {
  return (
    <section className="relative overflow-hidden mx-4 md:mx-8 rounded-[20px] bg-cream-100">
      {/* Gradient blobs — exact Figma colors */}
      <div
        className="absolute w-[713px] h-[713px] rounded-full"
        style={{
          background: "#FF450D",
          filter: "blur(298px)",
          left: "-402px",
          top: "444px",
        }}
      />
      <div
        className="absolute w-[918px] h-[576px] rounded-full"
        style={{
          background: "#FFCE60",
          filter: "blur(285px)",
          left: "423px",
          top: "-286px",
        }}
      />

      <div className="relative z-10 flex flex-col items-center px-6 md:px-12 py-14 md:py-16">
        {/* Title */}
        <h2 className="font-sans font-medium text-3xl md:text-[56px] md:leading-[100%] tracking-[-0.06em] text-neutral-700 text-center mb-14 md:mb-[80px]">
          Créez votre espace mariage
          <br />
          en{" "}
          <em className="font-serif font-normal italic">quelques minutes</em>
        </h2>

        {/* 3 columns */}
        <div className="flex flex-col md:flex-row justify-center gap-10 md:gap-0 w-full max-w-[1197px] mb-14">
          {steps.map((step) => (
            <div
              key={step.number}
              className="flex flex-col items-center gap-8 md:w-[399px]"
            >
              {/* Number badge */}
              <div className="flex items-center justify-center w-[54px] h-[54px] bg-cream-50 rounded-[4px]">
                <span className="font-serif italic text-[34px] leading-[100%] text-black">
                  {step.number}
                </span>
              </div>

              {/* Text */}
              <div className="flex flex-col items-center gap-3.5 max-w-[338px]">
                <h3 className="font-sans font-medium text-xl md:text-[28px] md:leading-[150%] tracking-[-0.04em] text-black text-center">
                  {step.title}
                </h3>
                <p className="font-sans font-medium text-base md:text-[20px] md:leading-[150%] tracking-[-0.02em] text-neutral-500 text-center">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/register"
          className="flex items-center justify-center rounded-full bg-[#20201E] border border-black px-6 py-3 font-sans font-medium text-lg tracking-[-0.04em] text-white transition-opacity hover:opacity-90"
        >
          Créer mon espace mariage
        </Link>
      </div>
    </section>
  );
}
