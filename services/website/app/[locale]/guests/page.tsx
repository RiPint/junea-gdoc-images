import { Suspense } from 'react';
import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { GuestsHeader } from './_components/guests-header';
import { StatsOverview } from './_components/stats-overview';
import { GuestTable } from './_components/guest-table';
import { PageHeader } from './_components/page-header';

type PageProps = {
  params: Promise<{ locale: string }>;
};

function GuestTableSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-5">
      <div className="flex items-center justify-center py-8">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
      </div>
    </div>
  );
}

export default async function GuestsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-[22px] p-6 h-full">
        <PageHeader />
        <GuestsHeader />

        <div className="flex flex-col gap-3">
          <StatsOverview />
          <Suspense fallback={<GuestTableSkeleton />}>
            <GuestTable />
          </Suspense>
        </div>
      </div>
    </ViewTransition>
  );
}
