import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { PageHeader } from './_components/page-header';
import { ProgressSteps } from './_components/progress-steps';
import { BudgetHeader } from './_components/budget-header';
import { BudgetList } from './_components/budget-list';
import { BudgetSummary } from './_components/budget-summary';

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
      
      <div className="w-full flex justify-center py-4">
        <ProgressSteps />
      </div>

      <div className="flex flex-col gap-6">
        <BudgetHeader />
        
        <div className="flex gap-6">
          {/* Left Column: Budget List */}
          <div className="flex-1">
            <BudgetList />
          </div>
          
          {/* Right Column: Summary */}
          <div className="w-[308px] shrink-0">
            <BudgetSummary />
          </div>
        </div>
      </div>
    </div>
    </ViewTransition>
  );
}

