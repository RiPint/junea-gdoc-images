import { Suspense } from 'react';
import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { guestKeys, type GuestFilters } from '@/hooks/use-guests';
import { fetchGuestsServer } from '@/lib/guests-queries';
import { GuestsHeader } from './_components/guests-header';
import { StatsOverview } from './_components/stats-overview';
import { GuestTable } from './_components/guest-table';
import { PageHeader } from './_components/page-header';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

type SearchParams = { [key: string]: string | string[] | undefined };

function parseFilters(searchParams: SearchParams): GuestFilters {
  const sort = searchParams.sort;
  const order = searchParams.order;
  const q = searchParams.q;
  const status = searchParams.status;
  const menu = searchParams.menu;

  return {
    sort: typeof sort === 'string' ? sort : undefined,
    order: order === 'asc' || order === 'desc' ? order : undefined,
    q: typeof q === 'string' ? q : undefined,
    status: typeof status === 'string' && status ? status.split(',').filter(Boolean) : undefined,
    menu: typeof menu === 'string' && menu ? menu.split(',').filter(Boolean) : undefined,
  };
}

function GuestsContentSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="h-[100px] rounded-2xl bg-cream-50 animate-pulse" />
      <div className="rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-5">
        <div className="flex items-center justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
        </div>
      </div>
    </div>
  );
}

async function GuestsContent({ searchParamsPromise }: { searchParamsPromise: Promise<SearchParams> }) {
  // Await searchParams INSIDE the Suspense boundary to avoid blocking the page
  const searchParams = await searchParamsPromise;
  const queryClient = getQueryClient();
  const parsedFilters = parseFilters(searchParams);

  // Build filters object matching client useMemo structure
  // Empty arrays and empty strings become undefined to match client behavior
  const queryFilters: GuestFilters = {
    sort: parsedFilters.sort || undefined,
    order: parsedFilters.order || undefined,
    q: parsedFilters.q || undefined,
    status: parsedFilters.status?.length ? parsedFilters.status : undefined,
    menu: parsedFilters.menu?.length ? parsedFilters.menu : undefined,
  };

  await queryClient.prefetchQuery({
    queryKey: guestKeys.list(queryFilters),
    queryFn: () => fetchGuestsServer(queryFilters),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex flex-col gap-3">
        <StatsOverview />
        <GuestTable />
      </div>
    </HydrationBoundary>
  );
}

export default async function GuestsPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-[22px] p-6 h-full">
        <PageHeader />
        <GuestsHeader />
        <Suspense fallback={<GuestsContentSkeleton />}>
          <GuestsContent searchParamsPromise={searchParams} />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
