"use client";

import Image from "next/image";

import { Link } from "@/i18n/routing";
import { LegalPageDialog } from "@/components/legal-page-dialog/legal-page-dialog";

const footerLinks = [
  { label: "FAQ", href: "#faq" },
  { label: "Tarifs", href: "#pricing" },
  { label: "Comparateur liste de mariage", href: "#compare" },
  { label: "Nous contacter", href: "#contact" },
];

const linkClass =
  "text-xs text-black underline hover:text-neutral-700 transition-colors cursor-pointer";

export function LandingFooter() {
  return (
    <footer className="relative bg-cream-100 rounded-[20px] px-6 md:px-14 py-14 md:py-[72px]">
      {/* Badge — top right */}
      <div className="absolute top-8 right-8 md:top-10 md:right-14 flex flex-col items-center gap-2">
        <Image
          src="/images/landing/regulatory-badge.png"
          alt="Plateforme de financement participatif régulée par les autorités françaises"
          width={120}
          height={120}
        />
        <p className="text-xs text-black text-center leading-tight">
          Immatriculé à l&apos;ORIAS
          <br />
          sous le numéro 26000409
        </p>
      </div>

      {/* Content: Logo + Links — centered */}
      <div className="flex flex-col items-center gap-7 max-w-[1148px] mx-auto">
        <Link href="/" className="flex items-center">
          <Image
            src="/logos/full_logo_black.svg"
            alt="Junea"
            width={140}
            height={35}
          />
        </Link>

        <nav className="flex flex-wrap justify-center gap-7">
          {footerLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-bold text-black hover:text-neutral-700 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Credits: Divider + Bottom row */}
      <div className="flex flex-col gap-7 max-w-[1148px] mx-auto mt-14 md:mt-[72px]">
        <div className="w-full border-t border-black" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-xs text-black">
            © 2026 Junéa. Tous droits réservés.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <LegalPageDialog
              slug="mentions-legales"
              trigger={<span className={linkClass}>Mentions légales</span>}
            />
            <LegalPageDialog
              slug="cgu"
              trigger={<span className={linkClass}>CGU</span>}
            />
            <LegalPageDialog
              slug="cgv"
              trigger={<span className={linkClass}>CGV</span>}
            />
            <LegalPageDialog
              slug="privacy-policy"
              trigger={
                <span className={linkClass}>
                  Politique de protection des données
                </span>
              }
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
