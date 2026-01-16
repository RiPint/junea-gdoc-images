import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getDatabase, findWeddingSiteBySlug } from '@junea/database';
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

  // If site is private, check if user is the owner
  if (site.private) {
    const session = await auth();
    const isOwner = session?.user?.id && site.wedding?.organizerId === session.user.id;
    
    if (!isOwner) {
      notFound();
    }
  }

  return <WeddingSiteDisplay site={site} />;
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
