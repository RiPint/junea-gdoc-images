import Image from "next/image";

const galleryCards = [
  {
    id: "gallery-1",
    src: "/second_carousel/second_carousel_1.png",
    title: "Son organisation",
    description:
      "Centralisez la gestion de vos invités, votre budget et vos prestataires en un seul endroit. Junéa simplifie chaque étape pour que vous puissiez profiter pleinement de vos préparatifs.",
    gradient:
      "linear-gradient(179.9deg, rgba(0,0,0,0) 3.15%, rgba(0,0,0,0.5) 102.59%)",
    wide: true,
  },
  {
    id: "gallery-2",
    src: "/second_carousel/second_carousel_2.png",
    title: "Ses prestataires",
    gradient:
      "linear-gradient(355.99deg, rgba(0,0,0,0) 2.93%, rgba(0,0,0,0.5) 97.44%)",
  },
  {
    id: "gallery-3",
    src: "/second_carousel/second_carousel_3.png",
    title: "Sa cérémonie",
    gradient:
      "linear-gradient(177.29deg, rgba(0,0,0,0) 40.92%, rgba(0,0,0,0.5) 93.09%)",
  },
  {
    id: "gallery-4",
    src: "/second_carousel/second_carousel_4.png",
    title: "Ses souvenirs",
    gradient:
      "linear-gradient(189.97deg, rgba(0,0,0,0) 41.17%, rgba(0,0,0,0.5) 85.42%)",
  },
];

function GalleryCard({ card }: { card: (typeof galleryCards)[number] }) {
  return (
    <div
      id={card.id}
      className={`relative shrink-0 overflow-hidden rounded-[20px] h-[400px] md:h-[636px] snap-start scroll-ml-4 md:scroll-ml-8 ${
        card.wide ? "w-[85vw] md:w-[519px]" : "w-[60vw] md:w-[237px]"
      }`}
    >
      <Image
        src={card.src}
        alt={card.title}
        fill
        className="object-cover"
        sizes={card.wide ? "519px" : "237px"}
      />
      <div className="absolute inset-0" style={{ background: card.gradient }} />
      <div className="absolute bottom-5 left-5 right-5">
        <p className="font-sans font-medium text-[28px] leading-[100%] tracking-[-0.06em] text-cream-50">
          {card.title}
        </p>
        {"description" in card && card.description && (
          <p className="font-sans font-medium text-[20px] leading-[150%] tracking-[-0.02em] text-cream-50 mt-3">
            {card.description}
          </p>
        )}
      </div>
    </div>
  );
}

export function LandingGallery() {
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
          {galleryCards.map((card) => (
            <GalleryCard key={card.id} card={card} />
          ))}
        </div>

        {/* Nav arrows — visible only when carousel overflows (small screens) */}
        <div className="flex justify-center gap-3 mt-6 @[1298px]/gallery:hidden">
          <a
            href="#gallery-1"
            className="flex items-center justify-center w-10 h-10 rounded-full border border-neutral-700 bg-cream-50 hover:bg-cream-100 transition-colors"
          >
            <span className="material-symbols-outlined text-lg text-neutral-700">
              chevron_left
            </span>
          </a>
          <a
            href="#gallery-4"
            className="flex items-center justify-center w-10 h-10 rounded-full border border-neutral-700 bg-cream-50 hover:bg-cream-100 transition-colors"
          >
            <span className="material-symbols-outlined text-lg text-neutral-700">
              chevron_right
            </span>
          </a>
        </div>
      </div>

      <style>{`
        .gallery-scroll::-webkit-scrollbar { display: none; }
        .gallery-scroll { scrollbar-width: none; }
      `}</style>
    </section>
  );
}
