import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { decodeId } from "@junea/database";
import { PageHeader } from "../../../../_components/page-header/page-header";
import { BudgetHeader } from "../../../_components/budget-header";
import { BudgetList } from "../../../_components/budget-list";
import { BudgetSummary } from "../../../_components/budget-summary";
import { BudgetHeaderSkeleton, BudgetListSkeleton } from "../../../_components/budget-skeletons";
import { PaymentDrawerContent } from "../../../_components/payment-drawer-content/payment-drawer-content";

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

  // Validate the ID is decodable, but pass the encoded ID to components
  const isValidId = decodeId(id) !== null;

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-6 h-full">
        <div
          className="rounded-2xl bg-cream-50 p-6"
          style={{ viewTransitionName: "page-header" }}
        >
          <PageHeader />
        </div>
        <Suspense fallback={<BudgetHeaderSkeleton />}>
          <BudgetHeader />
        </Suspense>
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

      {isValidId && (
        <Suspense fallback={null}>
          <PaymentDrawerContent budgetItemId={id} />
        </Suspense>
      )}
    </ViewTransition>
  );
}
