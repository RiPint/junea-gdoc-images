"use client";

import { useState } from "react";
import Image from "next/image";

const features = [
  {
    title: "Vos invités, parfaitement organisés",
    description:
      "Centralisez votre liste d'invités, suivez les réponses RSVP et gérez les tables en un seul endroit. Plus besoin de tableurs compliqués.",
    cta: "Créer ma liste d'invités",
    image: "/landing-features.png",
    alt: "Junéa guest management interface",
  },
  {
    title: "Un budget clair, sans prise de tête",
    description:
      "Suivez vos dépenses en temps réel, comparez les devis de vos prestataires et gardez le contrôle total de votre budget mariage.",
    cta: "Suivre mon budget",
    image: "/landing-features-2.png",
    alt: "Junéa budget management interface",
  },
  {
    title: "Un site de mariage, prêt en quelques minutes",
    description:
      "Créez un site élégant pour partager les détails de votre journée avec vos invités. Personnalisable et facile à utiliser.",
    cta: "Créer mon site de mariage",
    image: "/landing-features-3.png",
    alt: "Junéa wedding site builder",
  },
  {
    title: "Une liste de mariage avec une commission parmi les plus basses du marché",
    description:
      "Recevez les contributions de vos proches avec des frais réduits. Simple, sécurisé et transparent.",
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
