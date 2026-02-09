import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getDatabase, findWeddingSiteBySlug } from '@junea/database';
import { auth } from '@/lib/auth';
import { WeddingSiteDisplay } from './_components/wedding-site-display';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ edit?: string }>;
};

function WeddingSiteLoadingSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  );
}

type WeddingSiteContentProps = {
  slug: string;
  editParam: boolean;
};

async function WeddingSiteContent({ slug, editParam }: WeddingSiteContentProps) {
  const db = getDatabase();
  const site = await findWeddingSiteBySlug(db, slug.toLowerCase());
  
  if (!site) {
    notFound();
  }

  // Check if current user is the owner
  const session = await auth();
  const isOwner = !!(session?.user?.id && site.wedding?.organizerId === session.user.id);

  // If site is private, only owner can view
  if (site.private && !isOwner) {
    notFound();
  }

  // Edit mode is enabled if:
  // 1. URL param ?edit=true is present
  // 2. User is owner (automatically enable for owners)
  // The editParam from URL is typically used by the builder iframe
  const isEditMode = editParam || isOwner;

  return (
    <WeddingSiteDisplay 
      site={site} 
      isEditMode={isEditMode}
      isOwner={isOwner}
    />
  );
}

export default async function WeddingSitePage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  const { edit } = await searchParams;
  setRequestLocale(locale);

  // Parse edit param - true if "true" or "1"
  const editParam = edit === 'true' || edit === '1';

  return (
    <Suspense fallback={<WeddingSiteLoadingSkeleton />}>
      <WeddingSiteContent slug={slug} editParam={editParam} />
    </Suspense>
  );
}
