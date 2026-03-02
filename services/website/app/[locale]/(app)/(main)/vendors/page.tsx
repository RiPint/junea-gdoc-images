import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { PageHeader } from "../_components/page-header/page-header";
import { VendorsHeader } from "./_components/vendors-header";
import { VendorsList } from "./_components/vendors-list";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function VendorsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-6 h-full">
        <div
          className="rounded-2xl bg-cream-50 p-6"
          style={{ viewTransitionName: "page-header" }}
        >
          <PageHeader />
        </div>
        <VendorsHeader />
        <Suspense
          fallback={
            <div className="flex items-center justify-center rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
            </div>
          }
        >
          <VendorsList />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
