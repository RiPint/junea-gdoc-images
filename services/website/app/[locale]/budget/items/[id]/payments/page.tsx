import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/query-client";
import { fetchBudgetItemByIdServer } from "@/lib/budget-queries";
import { budgetKeys } from "@/hooks/use-budget";
import { PaymentFullPageContent } from "../../../_components/payment-full-page-content/payment-full-page-content";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function PaymentFullPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const budgetItemId = parseInt(id, 10);

  if (isNaN(budgetItemId)) {
    notFound();
  }

  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: budgetKeys.item(budgetItemId),
    queryFn: () => fetchBudgetItemByIdServer(budgetItemId),
  });

  const budgetItem = queryClient.getQueryData(budgetKeys.item(budgetItemId));

  if (!budgetItem) {
    notFound();
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PaymentFullPageContent budgetItemId={budgetItemId} />
    </HydrationBoundary>
  );
}
