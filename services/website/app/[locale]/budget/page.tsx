import { Suspense } from 'react';
import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { budgetKeys } from '@/hooks/use-budget';
import { fetchBudgetItemsServer, fetchBudgetSummaryServer } from '@/lib/budget-queries';
import { PageHeader } from './_components/page-header';
import { BudgetHeader } from './_components/budget-header';
import { BudgetList } from './_components/budget-list';
import { BudgetSummary } from './_components/budget-summary';

function BudgetContentSkeleton() {
  return (
    <div className="flex gap-6">
      <div className="flex-1 animate-pulse space-y-3">
        <div className="h-16 rounded-xl bg-cream-100" />
        <div className="h-16 rounded-xl bg-cream-100" />
        <div className="h-16 rounded-xl bg-cream-100" />
      </div>
      <div className="w-[308px] shrink-0 animate-pulse">
        <div className="h-[400px] rounded-2xl bg-cream-100" />
      </div>
    </div>
  );
}

async function BudgetContent() {
  // Mark as dynamic before using Date.now() (via dehydrate)
  await connection();

  const queryClient = getQueryClient();

  // Start prefetch but DON'T await - fire and forget
  // Client will use its cache if available, otherwise wait for this
  void queryClient.prefetchQuery({
    queryKey: budgetKeys.items(),
    queryFn: fetchBudgetItemsServer,
  });
  void queryClient.prefetchQuery({
    queryKey: budgetKeys.summary(),
    queryFn: fetchBudgetSummaryServer,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex gap-6">
        <div className="flex-1">
          <BudgetList />
        </div>
        <div className="w-[308px] shrink-0">
          <BudgetSummary />
        </div>
      </div>
    </HydrationBoundary>
  );
}

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function BudgetPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-8 h-full">
        <PageHeader />
        <BudgetHeader />
        <Suspense fallback={<BudgetContentSkeleton />}>
          <BudgetContent />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
