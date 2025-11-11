import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';

type PageProps = { params: Promise<{ locale: string }> };

const components = [
  { name: 'button', label: 'Button' },
  { name: 'locale-switcher', label: 'Locale Switcher' },
];

export default async function PlaygroundPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Component Playground</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {components.map((component) => (
            <Link
              key={component.name}
              href={`/playground/${component.name}`}
              className="block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
            >
              <div className="text-xl font-semibold">{component.label}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

