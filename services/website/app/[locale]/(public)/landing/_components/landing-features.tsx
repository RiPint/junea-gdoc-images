"use client";

import { useState } from "react";
import Image from "next/image";

const features = [
  {
    title: "Vos invités, parfaitement organisés",
    description:
      "Retrouvez toute votre liste d’invités dans un espace clair et intelligent. Suivez facilement les confirmations, les accompagnants et les réponses, sans jamais perdre le fil.",
    cta: "Créer ma liste d'invités",
    image: "/landing-features.png",
    alt: "Junéa guest management interface",
  },
  {
    title: "Un budget clair, sans prise de tête",
    description:
      "Suivez vos dépenses, visualisez votre budget et gardez le contrôle à chaque étape",
    cta: "Suivre mon budget",
    image: "/landing-features-2.png",
    alt: "Junéa budget management interface",
  },
  {
    title: "Un site de mariage, prêt en quelques minutes",
    description:
      "Un site à votre image : couleurs, photos, textes, infos pratiques, liste de cadeaux. Tout est au même endroit. Et après le mariage ? Une galerie privée pour revivre les meilleurs moments avec vos invités.",
    cta: "Créer mon site de mariage",
    image: "/landing-features-3.png",
    alt: "Junéa wedding site builder",
  },
  {
    title: "Une liste de mariage avec une commission parmi les plus basses du marché",
    description:
      "1% et 30 centimes par transaction.Intégrez votre cagnotte directement à votre site de mariage ou utilisez-la de façon indépendante, selon vos besoins.",
    cta: "Créer ma liste",
    image: "/landing-features-4.png",
    alt: "Junéa liste de mariage interface",
  },
];

export function LandingFeatures() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="px-4 md:px-8 py-20 md:py-28">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-start">
        {/* Left column */}
        <div className="flex flex-col gap-[13px] max-w-[476px]">
          {features.map((feature, index) => {
            const isActive = activeIndex === index;
            return (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className="flex flex-col items-start gap-[11px] text-left"
              >
                {isActive ? (
                  <>
                    <h3 className="font-sans font-medium text-[28px] leading-[150%] tracking-[-0.04em] text-black">
                      {feature.title}
                    </h3>
                    <p className="font-sans font-medium text-[20px] leading-[150%] tracking-[-0.02em] text-neutral-500">
                      {feature.description}
                    </p>
                    <span className="inline-flex items-center justify-center h-[50px] px-[23px] rounded-full bg-cream-100 font-sans font-medium text-[18px] leading-[150%] tracking-[-0.04em] text-neutral-700">
                        {feature.cta}
                    </span>
                  </>
                ) : (
                  <h3 className="font-sans font-medium text-[28px] leading-[100%] tracking-[-0.04em] text-black opacity-60">
                    {feature.title}
                  </h3>
                )}
                <div className="w-full h-0 border-t border-[#D3D0C8]" />
              </button>
            );
          })}
        </div>

        {/* Right column — crossfade between images */}
        <div className="relative rounded-2xl overflow-hidden aspect-square">
          {features.map((feature, index) => (
            <Image
              key={feature.image}
              src={feature.image}
              alt={feature.alt}
              fill
              className={`object-cover transition-opacity duration-500 ease-in-out ${
                activeIndex === index ? "opacity-100" : "opacity-0"
              }`}
              sizes="(max-width: 768px) 100vw, 50vw"
              priority={index === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
