import Image from "next/image";

import { Link } from "@/i18n/routing";

const footerLinks = [
  { label: "FAQ", href: "#faq" },
  { label: "Tarifs", href: "#pricing" },
  { label: "Comparateur cagnotte", href: "#compare" },
  { label: "Nous contacter", href: "#contact" },
];

const legalLinks = [
  { label: "Mentions légales", href: "#legal" },
  { label: "CGU/CGV", href: "#terms" },
  { label: "Politique de protection des données", href: "#privacy" },
];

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
            {legalLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs text-black underline hover:text-neutral-700 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
