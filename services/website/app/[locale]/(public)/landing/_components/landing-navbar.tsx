import Image from "next/image";

import { Link } from "@/i18n/routing";

export function LandingNavbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 bg-cream-50/80 backdrop-blur-md">
      <Link href="/" className="flex items-center">
        <Image
          src="/logos/full_logo_black.svg"
          alt="Junea"
          width={140}
          height={35}
          priority
        />
      </Link>

      <div className="flex items-center gap-3">
        <Link
          href="/login"
          className="rounded-full px-6 py-2.5 text-sm font-bold text-neutral-700 transition-opacity hover:opacity-70"
        >
          Se connecter
        </Link>
        <Link
          href="/register"
          className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          Créer mon espace mariage
        </Link>
      </div>
    </header>
  );
}
