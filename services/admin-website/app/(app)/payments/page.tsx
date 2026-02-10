'use client';

import { PaymentStats } from "./_components/payment-stats";
import { PaymentTable } from "./_components/payment-table";

export default function PaymentsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Paiements
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Contributions et transactions W-HA
        </p>
      </div>
      <PaymentStats />
      <PaymentTable />
    </div>
  );
}
