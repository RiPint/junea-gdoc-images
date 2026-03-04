"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";

interface LandingFaqProps {
  items: { question: string; answer: string }[];
}

export function LandingFaq({ items }: LandingFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (items.length === 0) return null;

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
          {items.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="flex flex-col items-start w-full">
                {/* Question row */}
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex items-center gap-6 py-5 w-full border-t border-black text-left"
                >
                  <div
                    className="flex-1 font-sans font-medium text-xl md:text-[28px] md:leading-[150%] tracking-[-0.04em] text-black [&>p]:m-0"
                    dangerouslySetInnerHTML={{ __html: faq.question }}
                  />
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
                    <div
                      className="font-sans font-medium text-base md:text-[20px] md:leading-[150%] tracking-[-0.02em] text-neutral-500 pb-6 [&>p]:mb-2 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:pl-6 [&>ol]:list-decimal [&>ol]:pl-6 [&>a]:underline"
                      dangerouslySetInnerHTML={{ __html: faq.answer }}
                    />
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
