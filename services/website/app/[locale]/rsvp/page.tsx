import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { PageHeader } from './_components/page-header';
import { RsvpBuilder } from './_components/rsvp-builder';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function RsvpPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col h-full">
        <div className="p-8 pb-0">
          <PageHeader />
        </div>
        <RsvpBuilder />
      </div>
    </ViewTransition>
  );
}
