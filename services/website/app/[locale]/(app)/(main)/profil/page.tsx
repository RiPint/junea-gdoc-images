import { ViewTransition } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { PageHeader } from '../_components/page-header/page-header';
import { ProfilForm } from './_components/profil-form';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ProfilPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ViewTransition>
      <div className="flex flex-col gap-6 p-6">
        <div className="rounded-2xl bg-cream-50 p-6" style={{ viewTransitionName: 'page-header' }}>
          <PageHeader />
        </div>

        <div className="mx-auto w-full max-w-lg">
          <div className="rounded-2xl bg-cream-50 p-8">
            <h2 className="font-heading text-xl font-bold text-neutral-900">Votre mariage</h2>
            <p className="mt-1.5 text-sm text-neutral-500">
              Ces informations nous permettent de créer votre espace Junea.
            </p>
            <div className="mt-6">
              <ProfilForm />
            </div>
          </div>
        </div>
      </div>
    </ViewTransition>
  );
}
