import { ViewTransition } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('about');

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-8 h-full">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">{t('title')}</h1>
        </div>

        <div className="space-y-4 text-lg text-neutral-600">
          <p>{t('paragraph1')}</p>
          <p>{t('paragraph2')}</p>
          <p>{t('paragraph3')}</p>
        </div>
      </div>
    </ViewTransition>
  );
}
