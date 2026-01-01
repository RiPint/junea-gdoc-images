import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { PageHeader } from './_components/page-header';
import { BudgetContent } from './_components/budget-content';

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
        <BudgetContent />
      </div>
    </ViewTransition>
  );
}


