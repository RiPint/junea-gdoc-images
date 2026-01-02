import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { PaymentFullPageContent } from "../../../_components/payment-full-page-content/payment-full-page-content";

// Return placeholder for static validation - actual pages are rendered dynamically
export function generateStaticParams() {
  return [{ id: "0" }];
}

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

function PaymentContentSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8">
      <div className="flex items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
      </div>
    </div>
  );
}

export default async function PaymentFullPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const budgetItemId = parseInt(id, 10);

  return (
    <div className="flex h-full flex-col p-8">
      <div className="mb-6">
        <Link
          href="/budget"
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Budget
        </Link>
      </div>

      <div className="mx-auto w-full max-w-lg">
        {isNaN(budgetItemId) ? (
          <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8 text-center text-neutral-500">
            Invalid budget item
          </div>
        ) : (
          <Suspense fallback={<PaymentContentSkeleton />}>
            <PaymentFullPageContent budgetItemId={budgetItemId} />
          </Suspense>
        )}
      </div>
    </div>
  );
}
