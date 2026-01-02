import { Suspense } from 'react';
import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { budgetKeys } from '@/hooks/use-budget';
import { fetchBudgetItemsServer, fetchBudgetSummaryServer } from '@/lib/budget-queries';
import { PageHeader } from './_components/page-header';
import { BudgetHeader } from './_components/budget-header';
import { BudgetList } from './_components/budget-list';
import { BudgetSummary } from './_components/budget-summary';

type PageProps = {
  params: Promise<{ locale: string }>;
};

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

export default async function BudgetPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-8 h-full">
        <PageHeader />
        <BudgetHeader />
        <Suspense fallback={null}>
          <BudgetData />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
