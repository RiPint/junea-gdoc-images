import { Suspense } from "react";
import { ViewTransition } from "react";
import { setRequestLocale } from "next-intl/server";
import { decodeId } from "@junea/database";
import { PageHeader } from "../../../_components/page-header/page-header";
import { GuestsHeader } from "../../_components/guests-header";
import { StatsOverview } from "../../_components/stats-overview";
import { GuestTable } from "../../_components/guest-table";
import { EditGuestPopover } from "./_components/edit-guest-popover";

// Return placeholder for static validation - actual pages are rendered dynamically
export function generateStaticParams() {
  return [{ id: "0" }];
}

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

function GuestTableSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-5">
      <div className="flex items-center justify-center py-8">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
      </div>
    </div>
  );
}

export default async function EditGuestPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  // Validate the ID is decodable, but pass the encoded ID to components
  const isValidId = decodeId(id) !== null;

  return (
    <ViewTransition>
      <div className="flex flex-col gap-[22px] p-6 h-full">
        <div
          className="rounded-2xl bg-cream-50 p-6"
          style={{ viewTransitionName: "page-header" }}
        >
          <PageHeader />
        </div>
        <GuestsHeader />

        <div className="flex flex-col gap-3">
          <StatsOverview />
          <Suspense fallback={<GuestTableSkeleton />}>
            <GuestTable />
          </Suspense>
        </div>
      </div>

      {isValidId && (
        <Suspense fallback={null}>
          <EditGuestPopover guestId={id} />
        </Suspense>
      )}
    </ViewTransition>
  );
}
