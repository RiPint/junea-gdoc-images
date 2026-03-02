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
        <Link href="/" className="flex items-center gap-1.5">
          <svg
            width="22"
            height="30"
            viewBox="0 0 22 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0"
          >
            <g clipPath="url(#clip_footer)">
              <path
                d="M20.7888 15.0831L20.4865 23.0765C20.4865 23.0765 20.1922 28.1504 17.0912 29.0986C17.069 29.105 17.0467 29.1082 17.0228 29.1082H10.0238C10.0095 29.1082 9.99678 29.1082 9.98405 29.1114C9.8154 29.1416 8.57438 29.2959 7.23472 27.7224C5.89506 26.1488 5.58003 23.7082 5.56094 23.5522C5.56094 23.5475 5.56094 23.5427 5.56094 23.5379C5.50526 23.277 5.42729 20.7027 5.58163 19.4267C5.58799 19.3757 5.61026 19.3296 5.64845 19.2946C5.70732 19.2405 5.82187 19.1737 6.04303 19.1291C6.37078 19.0639 6.52512 19.293 6.57762 19.398C6.59194 19.4283 6.59989 19.4601 6.59989 19.4951V20.1935C6.59989 20.1935 6.44875 23.3518 6.89742 24.4798C6.89742 24.4798 7.78204 26.8982 8.93078 27.5728C10.0795 28.2474 11.1837 28.0629 11.2871 28.0469C11.2935 28.0469 11.2967 28.0454 11.303 28.0438C11.4239 28.0167 12.8097 27.6715 13.47 25.9929C14.1383 24.3 14.1351 22.9636 14.1351 22.8697C14.1351 22.8665 14.1351 22.8633 14.1351 22.8585L14.3849 16.7314L14.6219 4.13512L14.6363 3.08503C14.6379 2.96411 14.7365 2.86865 14.8558 2.86865L20.8238 2.90366C20.9464 2.90366 21.0434 3.00548 21.0418 3.1264L20.7904 15.0783L20.7888 15.0831Z"
                fill="#2A2825"
              />
              <path
                d="M4.22297 16.7998C2.75444 16.1491 1.67094 14.9256 1.10453 13.5653C0.538113 12.2049 0.45697 10.7141 0.652668 9.2758C0.756086 8.51528 0.939057 7.74839 1.35591 7.07697C2.02097 6.00142 3.23494 5.25681 4.53164 4.81928C5.82834 4.38174 7.21891 4.21945 8.59676 4.06194C9.87755 3.91397 11.1583 3.76601 12.4391 3.61963"
                stroke="#2A2825"
                strokeWidth="1.11373"
                strokeMiterlimit="10"
                strokeLinecap="round"
              />
            </g>
            <defs>
              <clipPath id="clip_footer">
                <rect width="21.04" height="29.132" fill="white" />
              </clipPath>
            </defs>
          </svg>
          <span className="font-heading text-2xl font-bold tracking-tight text-neutral-900">
            JUNEA
          </span>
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
