import Image from "next/image";
import { Link } from "@/i18n/routing";

const heroCards = [
  {
    src: "/hero/hero-1.png",
    alt: "Wedding guests",
    left: -1.36,
    top: 0,
    rotate: 6.29,
    subtitle: "Invités et RSVP",
    title: "Gérez votre liste d’invités, suivez les réponses et centralisez toutes les informations.",
    gradient: true,
  },
  {
    src: "/hero/hero-2.png",
    alt: "Budget feature",
    left: 317.64,
    top: 31,
    rotate: 0,
    subtitle: "Budget maîtrisé",
    title: "Suivez vos dépenses, visualisez votre budget et gardez le contrôle simplement.",
    gradient: false,
  },
  {
    src: "/hero/hero-3.png",
    alt: "Wedding couple",
    left: 582.64,
    top: 18,
    rotate: 4.85,
    subtitle: "Site de mariage & Photos",
    title: "100% personnalisable, à l'image de votre mariage. Puis prolongez la magie grâce à une galerie photo partagée.",
    gradient: true,
  },
  {
    src: "/hero/hero-4.png",
    alt: "Liste de mariage feature",
    left: 903.25,
    top: 28.35,
    rotate: -1.13,
    subtitle: "Liste de mariage intégrée",
    title: "Centralisez les attentions de vos invités, avec l’une des commissions les plus basses du marché.",
    gradient: false,
  },
];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden rounded-[20px] mx-4 md:mx-8 mt-20 bg-cream-100">
      {/* Gradient blobs */}
      <div
        className="absolute w-[400px] h-[400px] rounded-full blur-[100px]"
        style={{ background: "#F6C75F", top: "-80px", left: "-80px" }}
      />
      <div
        className="absolute w-[350px] h-[350px] rounded-full blur-[100px]"
        style={{ background: "#FF696C", bottom: "-60px", right: "-60px" }}
      />

      {/* Content container */}
      <div className="relative z-10 flex flex-col items-center max-w-[1215px] mx-auto pt-16 pb-0">
        {/* Text column */}
        <div className="flex flex-col items-center gap-[30px] px-6 md:px-0 max-w-[729px]">
          {/* Badge */}
          <span
            className="inline-flex items-center justify-center h-[43px] px-5 rounded-full font-sans font-bold text-[16px] leading-[96%] uppercase tracking-normal text-neutral-700"
            style={{ background: "rgba(250, 249, 242, 0.4)", mixBlendMode: "hard-light" }}
          >
            NOUVELLE PLATEFORME ✦
          </span>

          {/* Headline + subtitle */}
          <div className="flex flex-col items-center gap-[23px]">
            <h1 className="font-sans font-medium text-4xl md:text-[72px] md:leading-[100%] tracking-[-0.06em] text-neutral-700 text-center">
              Tout votre mariage.
              <br />
              Enfin réuni au{" "}
              <em className="font-serif font-normal italic">même endroit.</em>
            </h1>
            <p className="font-sans font-medium text-base md:text-[20px] md:leading-[150%] tracking-[-0.02em] text-black text-center">
              Tout organiser. Tout centraliser. Tout simplifier.
            </p>
          </div>

          {/* CTA */}
          <Link
            href="/register"
            className="flex items-center justify-center rounded-full bg-[#20201E] border border-black px-[23px] py-[11px] font-sans font-medium text-[18px] leading-[150%] tracking-[-0.04em] text-white transition-opacity hover:opacity-90"
          >
            Créer mon espace mariage
          </Link>
        </div>

        {/* Mobile cards — vertical stack, no rotation */}
        <div className="flex md:hidden flex-col gap-4 w-full px-6 mt-10 pb-6">
          {heroCards.map((card) => (
            <Link
              key={card.src}
              href="/register"
              className="relative w-full aspect-[304/461] rounded-[20px] overflow-hidden shadow-large transition-transform duration-300 hover:scale-[1.03]"
            >
              <Image
                src={card.src}
                alt={card.alt}
                fill
                className={`object-cover${card.gradient ? " scale-110" : ""}`}
                sizes="(max-width: 768px) 100vw, 304px"
              />
              {card.gradient && (
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent to-60%" />
              )}
              <div className="absolute top-[25px] left-[30px] right-[20px] z-10">
                <p className="font-sans font-medium text-sm uppercase text-cream-50 leading-[150%]">
                  {card.subtitle}
                </p>
                <h3 className="font-sans font-medium text-[26px] leading-[100%] tracking-[-0.06em] text-cream-50 mt-1">
                  {card.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        {/* Desktop cards — responsive with proportional scaling */}
        <div
          className="hidden md:block relative w-full mt-[76px]"
          style={{ aspectRatio: "1218 / 500" }}
        >
          {heroCards.map((card) => (
            <Link
              key={card.src}
              href="/register"
              className="absolute rounded-[20px] overflow-hidden shadow-large transition-[scale] duration-300 hover:scale-[1.03]"
              style={{
                width: "24.96%",
                aspectRatio: "304 / 461",
                left: `${(card.left / 1218) * 100}%`,
                top: `${(card.top / 500) * 100}%`,
                rotate: `${card.rotate}deg`,
              }}
            >
              <Image
                src={card.src}
                alt={card.alt}
                fill
                className={`object-cover${card.gradient ? " scale-110" : ""}`}
                sizes="(max-width: 1352px) 25vw, 304px"
              />
              {card.gradient && (
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent to-60%" />
              )}
              <div className="absolute top-[5%] left-[10%] right-[7%] z-10">
                <p className="font-sans font-medium text-[10px] lg:text-xs uppercase text-cream-50 leading-[150%]">
                  {card.subtitle}
                </p>
                <h3 className="font-sans font-medium text-sm lg:text-lg xl:text-[22px] leading-[100%] tracking-[-0.06em] text-cream-50 mt-0.5 lg:mt-1">
                  {card.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
