import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthKitProvider } from '@workos-inc/authkit-nextjs/components';
import { PostHogIdentifier } from '../providers/posthog-provider';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { AppSidebarLayout } from '@/components/layout/app-sidebar-layout';
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  
  // You can fetch translations here if needed
  const title = locale === 'fr' ? 'Junea' : 'Junea';
  const description = locale === 'fr' 
    ? 'Le site public de Junea' 
    : 'The public website for Junea';
  
  return {
    title,
    description,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <AuthKitProvider>
          <NextIntlClientProvider messages={messages}>
            <PostHogIdentifier />
            <AppSidebarLayout>
              {children}
            </AppSidebarLayout>
          </NextIntlClientProvider>
        </AuthKitProvider>
      </body>
    </html>
  );
}

