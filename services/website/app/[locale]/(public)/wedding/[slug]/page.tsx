import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getDatabase, findWeddingSiteBySlug, findPotByWedding, encodeId } from '@junea/database';
import { auth } from '@/lib/auth';
import { WeddingSiteDisplay } from './_components/wedding-site-display';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

function WeddingSiteLoadingSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  );
}

async function WeddingSiteContent({ slug }: { slug: string }) {
  const db = getDatabase();
  const site = await findWeddingSiteBySlug(db, slug.toLowerCase());

  if (!site) {
    notFound();
  }

  // Check if current user is the owner
  const session = await auth();
  const isOwner = !!(session?.user?.id && site.wedding?.organizerId === session.user.id);

  // If site is not published, only owner can view
  if (!site.isPublished && !isOwner) {
    notFound();
  }

  // If wedding is suspended, block public access (owner can still preview)
  if (site.wedding?.status === 'suspended' && !isOwner) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50">
        <div className="max-w-sm px-6 text-center">
          <span className="material-symbols-outlined mb-4 block text-[48px] text-neutral-300">
            block
          </span>
          <h1 className="font-heading mb-2 text-xl font-bold text-neutral-900">
            Page indisponible
          </h1>
          <p className="text-sm text-neutral-500">
            Ce site de mariage n&apos;est pas disponible pour le moment.
          </p>
        </div>
      </div>
    );
  }

  // Fetch cagnotte token for the gift section link
  let cagnotteToken: string | null = null;
  if (site.weddingId) {
    const pot = await findPotByWedding(db, site.weddingId);
    if (pot?.isPublished) {
      cagnotteToken = encodeId(site.weddingId);
    }
  }

  return (
    <WeddingSiteDisplay
      site={site}
      isEditMode={isOwner}
      isOwner={isOwner}
      cagnotteToken={cagnotteToken}
    />
  );
}

export default async function WeddingSitePage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<WeddingSiteLoadingSkeleton />}>
      <WeddingSiteContent slug={slug} />
    </Suspense>
  );
}
