import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { PageHeader } from "../../../../_components/page-header/page-header";
import { BudgetHeader } from "../../../_components/budget-header";
import { BudgetList } from "../../../_components/budget-list";
import { BudgetSummary } from "../../../_components/budget-summary";
import { PaymentDrawerContent } from "../../../_components/payment-drawer-content/payment-drawer-content";

function BudgetListSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 pb-2">
        <div className="h-8 w-32 animate-pulse rounded-2xl bg-cream-100" />
      </div>
      <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8">
        <div className="flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
        </div>
      </div>
    </div>
  );
}

// Return placeholder for static validation - actual pages are rendered dynamically
export function generateStaticParams() {
  return [{ id: "0" }];
}

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function PaymentFullPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const budgetItemId = parseInt(id, 10);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-6 h-full">
        <div
          className="rounded-2xl bg-cream-50 p-6"
          style={{ viewTransitionName: "page-header" }}
        >
          <PageHeader />
        </div>
        <BudgetHeader />
        <div className="flex gap-6">
          <div className="flex-1">
            <Suspense fallback={<BudgetListSkeleton />}>
              <BudgetList />
            </Suspense>
          </div>
          <div className="w-[308px] shrink-0">
            <BudgetSummary />
          </div>
        </div>
      </div>

      {!isNaN(budgetItemId) && (
        <Suspense fallback={null}>
          <PaymentDrawerContent budgetItemId={budgetItemId} />
        </Suspense>
      )}
    </ViewTransition>
  );
}
