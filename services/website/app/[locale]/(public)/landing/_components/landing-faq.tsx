"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";

const faqs = [
  {
    question: "Est-ce que Junéa est gratuit ?",
    answer:
      "Oui, Junéa est entièrement gratuit pour l'organisation de votre mariage. La gestion des invités, le budget, le site de mariage et le plan de table sont inclus sans frais. Seule la cagnotte applique une commission réduite sur les contributions reçues.",
  },
  {
    question: "Mes données sont-elles sécurisées ?",
    answer:
      "Absolument. Vos données sont hébergées en Europe et protégées par un chiffrement de bout en bout. Nous ne partageons jamais vos informations avec des tiers. Votre vie privée est notre priorité et nous respectons scrupuleusement le RGPD.",
  },
  {
    question: "Comment créer mon compte ?",
    answer:
      "Il vous suffit de cliquer sur « Créer mon espace mariage » et de renseigner votre adresse e-mail. Votre espace est prêt en moins d'une minute.",
  },
  {
    question: "Puis-je personnaliser mon site de mariage ?",
    answer:
      "Oui, vous pouvez personnaliser les couleurs, les polices, les photos et le contenu de votre site de mariage pour qu'il vous ressemble parfaitement. Plusieurs thèmes sont disponibles.",
  },
  {
    question: "Comment fonctionne la cagnotte ?",
    answer:
      "Vos invités peuvent contribuer en ligne de manière sécurisée. Les fonds sont transférés directement sur votre compte bancaire avec une commission parmi les plus basses du marché.",
  },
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
