import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/button/button';
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';
import { ThemeSwitcher } from '@/components/theme-switcher/theme-switcher';
import { notFound } from 'next/navigation';

type PageProps = {
  params: Promise<{
    locale: string;
    component: string;
  }>
};

function ButtonDemo() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">Variants</h2>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">Sizes</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">States</h2>
        <div className="flex flex-wrap gap-4">
          <Button>Normal</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>
    </div>
  );
}

const components: Record<string, React.ComponentType> = {
  'button': ButtonDemo,
  'locale-switcher': LocaleSwitcher,
  'theme-switcher': ThemeSwitcher,
};

export async function generateStaticParams() {
  return Object.keys(components).map(component => ({
    component,
  }));
}

export default async function ComponentPlaygroundPage({ params }: PageProps) {
  const { locale, component } = await params;
  setRequestLocale(locale);

  const Component = components[component];

  if (!Component) {
    notFound();
  }

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <Link href="/playground" className="mb-4 inline-block text-blue-600 hover:underline dark:text-blue-400">
              &larr; Back to Playground
            </Link>
            <h1 className="text-4xl font-bold capitalize text-slate-900 dark:text-slate-100">{component.replace('-', ' ')}</h1>
          </div>
          <ThemeSwitcher />
        </div>

        <div className="rounded-lg bg-white p-8 shadow dark:bg-slate-800 dark:shadow-slate-900/50">
          <Component />
        </div>
      </div>
    </div>
  );
}

