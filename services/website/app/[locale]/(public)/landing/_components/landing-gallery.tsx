"use client";

import Image from "next/image";
import { useState } from "react";

const galleryCards = [
  {
    id: "gallery-1",
    src: "/second_carousel/second_carousel_1.png",
    title: "Sécurisé et fiable",
    description:
      "Vos données et votre liste de mariage sont protégées selon les standards les plus stricts. Hébergement sécurisé et conformité européenne.",
    gradient:
      "linear-gradient(179.9deg, rgba(0,0,0,0) 3.15%, rgba(0,0,0,0.5) 102.59%)",
  },
  {
    id: "gallery-2",
    src: "/second_carousel/second_carousel_2.png",
    title: "Simple à utiliser",
    description:
      "Invités, RSVP, budget et site : tout est centralisé dans un seul espace clair, sans tableur ni outils dispersés.",
    gradient:
      "linear-gradient(355.99deg, rgba(0,0,0,0) 2.93%, rgba(0,0,0,0.5) 97.44%)",
  },
  {
    id: "gallery-3",
    src: "/second_carousel/second_carousel_3.png",
    title: "Sans frais cachés",
    description:
      "Seulement 1% et 30 centimes de commission sur la liste de mariage. Pas de frais cachés, pas de surprises.",
    gradient:
      "linear-gradient(177.29deg, rgba(0,0,0,0) 40.92%, rgba(0,0,0,0.5) 93.09%)",
  },
  {
    id: "gallery-4",
    src: "/second_carousel/second_carousel_4.png",
    title: "Pensé pour vous",
    description:
      "Créez un site, une liste de mariage ou gérez vos invités indépendamment, ou utilisez Junéa pour tout centraliser.",
    gradient:
      "linear-gradient(189.97deg, rgba(0,0,0,0) 41.17%, rgba(0,0,0,0.5) 85.42%)",
  },
];

function GalleryCard({
  card,
  expanded,
  onClick,
}: {
  card: (typeof galleryCards)[number];
  expanded: boolean;
  onClick: () => void;
}) {
  return (
    <div
      id={card.id}
      onClick={onClick}
      className={`relative shrink-0 overflow-hidden rounded-[20px] h-[400px] md:h-[636px] snap-start scroll-ml-4 md:scroll-ml-8 cursor-pointer transition-[width] duration-500 ease-in-out ${
        expanded ? "w-[85vw] md:w-[519px]" : "w-[60vw] md:w-[237px]"
      }`}
    >
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[85vw] md:w-[519px]">
        <Image
          src={card.src}
          alt={card.title}
          fill
          className="object-cover"
          sizes="519px"
        />
      </div>
      <div
        className="absolute inset-0"
        style={{ background: card.gradient }}
      />
      <div className="absolute bottom-5 left-5 right-5">
        <p className="font-sans font-medium text-[28px] leading-[100%] tracking-[-0.06em] text-cream-50">
          {card.title}
        </p>
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${
            expanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <p className="font-sans font-medium text-[20px] leading-[150%] tracking-[-0.02em] text-cream-50 mt-3">
              {card.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingGallery() {
  const [expandedIndex, setExpandedIndex] = useState(0);

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-[1298px] mx-auto flex flex-col items-center gap-16 md:gap-[86px] px-4 md:px-8">
        <h2 className="font-sans font-medium text-3xl md:text-[56px] md:leading-[100%] tracking-[-0.06em] text-neutral-700 text-center">
          Organisez votre mariage
          <br />
          en toute{" "}
          <em className="font-serif font-normal italic">confiance</em>
        </h2>
      </div>

      {/* Carousel wrapper — arrows hidden when no overflow via @container */}
      <div className="relative mt-16 md:mt-[86px] @container/gallery">
        {/* Scrollable track */}
        <div
          className="gallery-scroll flex gap-[23px] overflow-x-auto scroll-smooth snap-x snap-mandatory px-4 md:px-8 mx-auto"
          style={{ maxWidth: "calc(1298px + 4rem)" }}
        >
          {galleryCards.map((card, index) => (
            <GalleryCard
              key={card.id}
              card={card}
              expanded={index === expandedIndex}
              onClick={() => setExpandedIndex(index)}
            />
          ))}
        </div>

        {/* Nav arrows — visible only when carousel overflows (small screens) */}
        <div className="flex justify-center gap-3 mt-6 @[1298px]/gallery:hidden">
          <button
            type="button"
            onClick={() =>
              setExpandedIndex((prev) => Math.max(0, prev - 1))
            }
            className="flex items-center justify-center w-10 h-10 rounded-full border border-neutral-700 bg-cream-50 hover:bg-cream-100 transition-colors"
          >
            <span className="material-symbols-outlined text-lg text-neutral-700">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              setExpandedIndex((prev) =>
                Math.min(galleryCards.length - 1, prev + 1)
              )
            }
            className="flex items-center justify-center w-10 h-10 rounded-full border border-neutral-700 bg-cream-50 hover:bg-cream-100 transition-colors"
          >
            <span className="material-symbols-outlined text-lg text-neutral-700">
              chevron_right
            </span>
          </button>
        </div>
      </div>

      <style>{`
        .gallery-scroll::-webkit-scrollbar { display: none; }
        .gallery-scroll { scrollbar-width: none; }
      `}</style>
    </section>
  );
}
