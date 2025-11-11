import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/button/button';
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';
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
        <h2 className="text-2xl font-semibold mb-4">Variants</h2>
        <div className="flex gap-4 flex-wrap">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Sizes</h2>
        <div className="flex gap-4 items-center flex-wrap">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">States</h2>
        <div className="flex gap-4 flex-wrap">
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
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/playground" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Playground
          </Link>
          <h1 className="text-4xl font-bold capitalize">{component.replace('-', ' ')}</h1>
        </div>

        <div className="bg-white p-8 rounded-lg shadow">
          <Component />
        </div>
      </div>
    </div>
  );
}

