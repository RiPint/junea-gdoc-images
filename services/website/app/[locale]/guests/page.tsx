import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { GuestsHeader } from './_components/guests-header';
import { ProgressSteps } from './_components/progress-steps';
import { StatsOverview } from './_components/stats-overview';
import { GuestTable } from './_components/guest-table';
import { PageHeader } from './_components/page-header';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function GuestsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-8 h-full">
        <PageHeader />

        <div className="w-full flex justify-center py-4">
          <ProgressSteps />
        </div>

        <div className="space-y-6">
          <GuestsHeader />
          <StatsOverview />
          <GuestTable />
        </div>
      </div>
    </ViewTransition>
  );
}
