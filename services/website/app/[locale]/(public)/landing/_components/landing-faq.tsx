"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";

const faqs = [
  {
    question: "Est-ce que Junéa est gratuit ?",
    answer:
      "Oui. Votre espace mariage, la gestion des invités, du budget et la création de votre site sont 100 % gratuits. Junéa se rémunère uniquement sur les contributions reçues, afin de couvrir les frais bancaires, techniques et de développement du site. Elle est simple et transparente : 1 % + 0,30 € par participation, parmi les plus basses du marché.",
  },
  {
    question: "Puis-je personnaliser mon site de mariage ?",
    answer:
      "Oui, vous pouvez personnaliser les couleurs, les polices, les photos et le contenu de votre site de mariage pour qu'il vous ressemble parfaitement. Plusieurs thèmes sont disponibles.",
  },
  {
    question: "Mes invités doivent-ils créer un compte ?",
    answer:
      "Non, vos invités n'ont pas besoin de créer de compte. Ils peuvent accéder à votre site de mariage, répondre au RSVP et contribuer à la cagnotte directement via le lien que vous leur partagez.",
  },
  {
    question: "La cagnotte est-elle sécurisée ?",
    answer:
      "Les paiements sont opérés par un prestataire de services de paiement agréé et régulé en Europe. Chaque transaction bénéficie de protocoles de sécurité conformes aux standards bancaires les plus exigeants, garantissant la protection de vos données et des contributions reçues.",
  },
  {
    question: "Comment les invités participent-ils à la cagnotte ?",
    answer:
      "Ils accèdent à votre cagnotte via votre lien et peuvent contribuer en quelques clics, de manière simple et sécurisée par CB, Apple Pay, Google Pay.",
  },
  // commented out untill feature released, /!\ dont delete /!\
  // {
  //   question: "Comment fonctionne la galerie photo après le mariage ?",
  //   answer:
  //     "La galerie photo permet à vos invités de partager leurs photos et vidéos du mariage dans un espace centralisé. Vous pouvez ensuite les consulter, les télécharger et les partager facilement.",
  // },
  // {
  //   question: "La galerie photo est-elle privée et sécurisée ?",
  //   answer:
  //     "Oui, la galerie photo est privée et accessible uniquement aux personnes disposant du lien de partage. Vos souvenirs restent protégés et ne sont jamais partagés publiquement.",
  // },
];

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="px-4 md:px-8 py-20 md:py-28">
      <div className="flex flex-col items-center gap-[80px] max-w-[768px] mx-auto">
        {/* Title */}
        <h2 className="font-sans font-medium text-3xl md:text-[56px] md:leading-[100%] tracking-[-0.06em] text-neutral-700 text-center">
          FAQs{" "}
          <em className="font-serif font-normal italic">Junéa</em>
        </h2>

        {/* Accordion list */}
        <div className="flex flex-col items-start w-full border-b border-black">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="flex flex-col items-start w-full">
                {/* Question row */}
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex items-center gap-6 py-5 w-full border-t border-black text-left"
                >
                  <span className="flex-1 font-sans font-medium text-xl md:text-[28px] md:leading-[150%] tracking-[-0.04em] text-black">
                    {faq.question}
                  </span>
                  <span
                    className={`material-symbols-outlined shrink-0 text-[32px] text-black transition-transform duration-200 ${
                      isOpen ? "" : "rotate-180"
                    }`}
                  >
                    keyboard_arrow_up
                  </span>
                </button>

                {/* Answer */}
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out w-full ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="font-sans font-medium text-base md:text-[20px] md:leading-[150%] tracking-[-0.02em] text-neutral-500 pb-6">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <Link
          href="/register"
          className="flex items-center justify-center rounded-full bg-[#20201E] border border-black px-[23px] py-[11px] font-sans font-medium text-[18px] leading-[150%] tracking-[-0.04em] text-white transition-opacity hover:opacity-90"
        >
          Nous contacter
        </Link>
      </div>
    </section>
  );
}
