export default function WeddingSiteNotFound() {
  return (
    <div className="min-h-screen bg-cream-50 flex flex-col items-center justify-center px-6">
      <div className="max-w-md text-center">
        {/* Icon */}
        <div className="mb-8 flex justify-center">
          <div className="w-20 h-20 rounded-full bg-cream-100 border border-neutral-300 flex items-center justify-center">
            <span className="material-symbols-outlined text-[40px] text-neutral-500">
              lock
            </span>
          </div>
        </div>

        {/* Title */}
        <h1 className="font-heading text-[32px] md:text-[40px] font-medium leading-[120%] tracking-[-0.03em] text-neutral-800 mb-4">
          Page introuvable
        </h1>

        {/* Message */}
        <p className="text-[16px] leading-[150%] tracking-[-0.02em] text-neutral-600 mb-8">
          Ce site de mariage n&apos;existe pas ou est actuellement privé.
          <br />
          Si vous pensez qu&apos;il s&apos;agit d&apos;une erreur, contactez les mariés.
        </p>

        {/* CTA - Using <a> because not-found.tsx renders outside Suspense
           and i18n Link accesses dynamic locale data, breaking PPR builds */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-800 text-cream-50 text-[14px] font-medium leading-[150%] tracking-[-0.02em] hover:bg-neutral-700 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Retour à l&apos;accueil
        </a>
      </div>

      {/* Decorative elements */}
      <div className="absolute bottom-8 text-center">
        <p className="text-[12px] text-neutral-400">
          Junea — Votre mariage, simplifié
        </p>
      </div>
    </div>
  );
}
