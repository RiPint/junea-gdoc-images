import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import {
  getDatabase,
  decodeId,
  encodeId,
  findPotByWeddingFull,
  getContributionStats,
} from '@junea/database';
import { CagnottePublicDisplay } from './_components/cagnotte-public-display';

type PageProps = {
  params: Promise<{ locale: string; token: string }>;
};

function CagnotteSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  );
}

async function CagnotteContent({ token }: { token: string }) {
  const weddingId = decodeId(token);

  if (weddingId === null) {
    notFound();
  }

  const db = getDatabase();
  const [pot, stats] = await Promise.all([
    findPotByWeddingFull(db, weddingId),
    getContributionStats(db, weddingId).catch(() => ({ totalAmount: 0, count: 0 })),
  ]);

  if (!pot || !pot.isPublished) {
    notFound();
  }

  // Get real stats with pot.id
  const realStats = await getContributionStats(db, pot.id);

  const publicData = {
    title: pot.title,
    description: pot.description,
    objective: pot.objective,
    goal: pot.goal,
    mode: pot.mode as 'free' | 'gift_list' | 'both',
    theme: pot.theme,
    coverImage: pot.coverImage,
    coverImageHeight: pot.coverImageHeight ?? 200,
    coverImagePosition: pot.coverImagePosition ?? 'center',
    titleFont: pot.titleFont ?? null,
    backgroundColor: pot.backgroundColor ?? null,
    textColor: pot.textColor ?? null,
    accentColor: pot.accentColor ?? null,
    totalCollected: realStats.totalAmount,
    contributionsCount: realStats.count,
    items: pot.items?.map((item) => ({
      id: encodeId(item.id),
      title: item.title,
      description: item.description,
      targetAmount: item.targetAmount,
      imageUrl: item.imageUrl,
    })) ?? [],
  };

  return <CagnottePublicDisplay data={publicData} token={token} />;
}

export default async function PublicCagnottePage({ params }: PageProps) {
  const { locale, token } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<CagnotteSkeleton />}>
      <CagnotteContent token={token} />
    </Suspense>
  );
}
