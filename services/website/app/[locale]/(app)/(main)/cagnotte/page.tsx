import { Suspense } from 'react';
import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { PageHeader } from '../_components/page-header/page-header';
import { CagnotteBuilder } from './_components/cagnotte-builder';

type PageProps = {
  params: Promise<{ locale: string }>;
};

function CagnotteBuilderSkeleton() {
  return (
    <div className="flex-1 p-8">
      <div className="h-96 animate-pulse rounded-2xl bg-cream-100" />
    </div>
  );
}

export default async function CagnottePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col h-full">
        <div className="p-6 pb-0">
          <div className="rounded-2xl bg-cream-50 p-6" style={{ viewTransitionName: 'page-header' }}>
            <PageHeader />
          </div>
        </div>
        <Suspense fallback={<CagnotteBuilderSkeleton />}>
          <CagnotteBuilder />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
