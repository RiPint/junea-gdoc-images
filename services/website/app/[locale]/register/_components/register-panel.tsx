import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

export async function RegisterPanel() {
  const t = await getTranslations('auth');

  return (
    <div className="relative h-full overflow-hidden rounded-2xl bg-cream-50">
      {/* Gradient blobs */}
      <div className="absolute -left-36 -top-20 h-[600px] w-[600px] rounded-full bg-[#F6C75F] blur-[250px]" />
      <div className="absolute left-64 top-10 h-[600px] w-[600px] rounded-full bg-[#F39333] blur-[250px]" />
      <div className="absolute -left-36 bottom-0 h-[600px] w-[954px] rounded-full bg-[#FFB7B8] blur-[250px]" />
      <div className="absolute -left-12 bottom-20 h-[600px] w-[954px] rounded-full bg-[#FFB7B8] blur-[250px]" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col px-20 pt-36">
        <h2 className="max-w-md text-cream-50">{t('panelTitle')}</h2>
        <p className="mt-2 max-w-sm text-xs leading-relaxed tracking-tight text-cream-50">
          {t('panelSubtitle')}
        </p>

        {/* Dashboard preview + floating card */}
        <div className="relative mt-8">
          <Image
            src="/register-dashboard.png"
            alt="Junea dashboard preview"
            width={1370}
            height={856}
            className="w-full rounded-t-xl shadow-xlarge"
            priority
          />
          <div className="absolute -bottom-8 -right-6 w-[50%] rounded-2xl bg-cream-50 shadow-xlarge">
            <Image
              src="/register-budget-card.png"
              alt="Budget card preview"
              width={326}
              height={112}
              className="w-full rounded-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
