import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

type PageProps = {
  params: Promise<{ locale: string; token: string }>;
};

export default async function MerciPage({ params }: PageProps) {
  const { locale, token } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('cagnotte.thank_you');

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 px-4">
      <div className="max-w-[480px] w-full text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-green-50 flex items-center justify-center">
          <span className="material-symbols-outlined text-[32px] text-green-600">check_circle</span>
        </div>
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-[-0.03em] text-neutral-900 mb-2">
            {t('title')}
          </h1>
          <p className="text-sm text-neutral-500 leading-[150%]">
            {t('description')}
          </p>
        </div>
        <Link
          href={`/c/${token}` as '/'}
          className="inline-flex px-6 py-2.5 bg-neutral-900 text-cream-50 text-sm font-medium rounded-full hover:bg-neutral-800 transition-colors"
        >
          {t('back')}
        </Link>
      </div>
    </div>
  );
}
