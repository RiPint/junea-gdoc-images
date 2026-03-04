import { Suspense } from 'react';
import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { PageHeader } from '../_components/page-header/page-header';
import { RsvpBuilder } from './_components/rsvp-builder';

type PageProps = {
  params: Promise<{ locale: string }>;
};

function RsvpBuilderSkeleton() {
  return (
    <div className="flex-1 p-8">
      <div className="h-96 animate-pulse rounded-2xl bg-cream-100" />
    </div>
  );
}

export default async function RsvpPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col h-full">
        <div className="p-8 pb-0">
          <PageHeader />
        </div>
        <Suspense fallback={<RsvpBuilderSkeleton />}>
          <RsvpBuilder />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
