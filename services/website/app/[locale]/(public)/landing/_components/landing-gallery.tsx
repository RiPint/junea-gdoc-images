import Image from "next/image";

const galleryCards = [
  {
    src: "/second_carousel/second_carousel_1.png",
    title: "Son organisation",
    description:
      "Centralisez la gestion de vos invités, votre budget et vos prestataires en un seul endroit. Junéa simplifie chaque étape pour que vous puissiez profiter pleinement de vos préparatifs.",
    gradient:
      "linear-gradient(179.9deg, rgba(0,0,0,0) 3.15%, rgba(0,0,0,0.5) 102.59%)",
    wide: true,
  },
  {
    src: "/second_carousel/second_carousel_2.png",
    title: "Ses prestataires",
    gradient:
      "linear-gradient(355.99deg, rgba(0,0,0,0) 2.93%, rgba(0,0,0,0.5) 97.44%)",
  },
  {
    src: "/second_carousel/second_carousel_3.png",
    title: "Sa cérémonie",
    gradient:
      "linear-gradient(177.29deg, rgba(0,0,0,0) 40.92%, rgba(0,0,0,0.5) 93.09%)",
  },
  {
    src: "/second_carousel/second_carousel_4.png",
    title: "Ses souvenirs",
    gradient:
      "linear-gradient(189.97deg, rgba(0,0,0,0) 41.17%, rgba(0,0,0,0.5) 85.42%)",
  },
];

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

      {/* Horizontal scrollable carousel */}
      <div className="overflow-x-auto px-4 md:px-8">
        <div className="flex gap-[23px] min-w-[1298px] mx-auto w-max">
          {galleryCards.map((card) => (
            <div
              key={card.title}
              className={`relative shrink-0 overflow-hidden rounded-[20px] h-[636px] ${
                card.wide ? "w-[519px]" : "w-[237px]"
              }`}
            >
              <Image
                src={card.src}
                alt={card.title}
                fill
                className="object-cover"
                sizes={card.wide ? "519px" : "237px"}
              />
              <div
                className="absolute inset-0"
                style={{ background: card.gradient }}
              />

              {/* Text overlay */}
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
          ))}
        </div>
      </div>
    </section>
  );
}
