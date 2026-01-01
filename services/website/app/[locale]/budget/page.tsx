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

function BudgetLoading() {
  return (
    <div className="flex flex-col gap-6 p-8 h-full">
      <div className="h-12 w-48 animate-pulse rounded-lg bg-cream-100" />
      <div className="flex gap-6">
        <div className="flex-1 h-64 animate-pulse rounded-2xl bg-cream-100" />
        <div className="w-[308px] h-64 animate-pulse rounded-2xl bg-cream-100" />
      </div>
    </div>
  );
}

async function BudgetPageContent() {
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
      <div className="flex flex-col gap-6 p-8 h-full">
        <PageHeader />
        <BudgetContent />
      </div>
    </HydrationBoundary>
  );
}

export default async function BudgetPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <Suspense fallback={<BudgetLoading />}>
        <BudgetPageContent />
      </Suspense>
    </ViewTransition>
  );
}
