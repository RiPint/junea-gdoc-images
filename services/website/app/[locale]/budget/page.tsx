import { Suspense } from 'react';
import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { budgetKeys } from '@/hooks/use-budget';
import { fetchBudgetItemsServer, fetchBudgetSummaryServer } from '@/lib/budget-queries';
import { PageHeader } from './_components/page-header';
import { BudgetContent } from './_components/budget-content';

type PageProps = {
  params: Promise<{ locale: string }>;
};

function BudgetContentSkeleton() {
  return (
    <div className="flex flex-1 gap-6">
      <div className="flex-1 rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8">
        <div className="flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
        </div>
      </div>
      <div className="w-[308px] h-64 animate-pulse rounded-2xl bg-cream-100" />
    </div>
  );
}

async function BudgetData() {
  const queryClient = getQueryClient();

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: budgetKeys.items(),
      queryFn: fetchBudgetItemsServer,
    }),
    queryClient.prefetchQuery({
      queryKey: budgetKeys.summary(),
      queryFn: fetchBudgetSummaryServer,
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <BudgetContent />
    </HydrationBoundary>
  );
}

export default async function BudgetPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-8 h-full">
        <PageHeader />
        <Suspense fallback={<BudgetContentSkeleton />}>
          <BudgetData />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
