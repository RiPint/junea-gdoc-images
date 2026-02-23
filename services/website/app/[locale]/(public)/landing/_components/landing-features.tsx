"use client";

import { useState } from "react";
import Image from "next/image";

const features = [
  {
    title: "Vos invités, parfaitement organisés",
    description:
      "Centralisez votre liste d'invités, suivez les réponses RSVP et gérez les tables en un seul endroit. Plus besoin de tableurs compliqués.",
  },
  {
    title: "Un budget clair, sans prise de tête",
    description:
      "Suivez vos dépenses en temps réel, comparez les devis de vos prestataires et gardez le contrôle total de votre budget mariage.",
  },
  {
    title: "Un site de mariage, prêt en quelques minutes",
    description:
      "Créez un site élégant pour partager les détails de votre journée avec vos invités. Personnalisable et facile à utiliser.",
  },
  {
    title: "Une cagnotte avec une commission parmi les plus basses du marché",
    description:
      "Recevez les contributions de vos proches avec des frais réduits. Simple, sécurisé et transparent.",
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
                {/* Active: title + description + CTA */}
                {isActive ? (
                  <>
                    <h3 className="font-sans font-medium text-[28px] leading-[150%] tracking-[-0.04em] text-black">
                      {feature.title}
                    </h3>
                    <p className="font-sans font-medium text-[20px] leading-[150%] tracking-[-0.02em] text-neutral-500">
                      {feature.description}
                    </p>
                    <span className="inline-flex items-center justify-center h-[50px] px-[23px] rounded-full bg-cream-100 font-sans font-medium text-[18px] leading-[150%] tracking-[-0.04em] text-neutral-700">
                      Voir les détails
                    </span>
                  </>
                ) : (
                  <h3 className="font-sans font-medium text-[28px] leading-[100%] tracking-[-0.04em] text-black opacity-60">
                    {feature.title}
                  </h3>
                )}
                {/* Divider */}
                <div className="w-full h-0 border-t border-[#D3D0C8]" />
              </button>
            );
          })}
        </div>

        {/* Right column — app screenshot */}
        <div className="relative rounded-2xl overflow-hidden">
          <Image
            src="/landing-features.png"
            alt="Junéa guest management interface"
            width={780}
            height={780}
            className="w-full h-auto"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </div>
    </section>
  );
}
