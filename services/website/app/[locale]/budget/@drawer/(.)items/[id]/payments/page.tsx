import { Suspense } from "react";
import { PaymentDrawerContent } from "../../../../_components/payment-drawer-content/payment-drawer-content";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PaymentDrawerPage({ params }: PageProps) {
  const { id } = await params;
  const budgetItemId = parseInt(id, 10);

  if (isNaN(budgetItemId)) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <PaymentDrawerContent budgetItemId={budgetItemId} />
    </Suspense>
  );
}
