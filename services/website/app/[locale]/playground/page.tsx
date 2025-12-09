import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ThemeSwitcher } from '@/components/theme-switcher/theme-switcher';

type PageProps = { params: Promise<{ locale: string }> };

const components = [
  { name: 'button', label: 'Button' },
  { name: 'locale-switcher', label: 'Locale Switcher' },
  { name: 'theme-switcher', label: 'Theme Switcher' },
];

export default async function PlaygroundPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">Component Playground</h1>
          <ThemeSwitcher />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {components.map((component) => (
            <Link
              key={component.name}
              href={`/playground/${component.name}`}
              className="block rounded-lg bg-white p-6 shadow transition-shadow hover:shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50 dark:hover:shadow-slate-900/70"
            >
              <div className="text-xl font-semibold text-slate-900 dark:text-slate-100">{component.label}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

