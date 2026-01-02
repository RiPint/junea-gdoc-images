import { notFound } from "next/navigation";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/query-client";
import { fetchBudgetItemByIdServer } from "@/lib/budget-queries";
import { budgetKeys } from "@/hooks/use-budget";
import { PaymentDrawerContent } from "../../../../_components/payment-drawer-content/payment-drawer-content";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PaymentDrawerPage({ params }: PageProps) {
  const { id } = await params;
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
      <PaymentDrawerContent budgetItemId={budgetItemId} />
    </HydrationBoundary>
  );
}
