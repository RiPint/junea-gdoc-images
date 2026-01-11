import type { ReactNode } from "react";
import { SessionProvider } from 'next-auth/react';
import { PostHogIdentifier } from '../../providers/posthog-provider';
import { ThemeProvider } from '@/components/theme-provider/theme-provider';
import { QueryProvider } from '@/providers/query-provider';
import { AppSidebarLayout } from "@/components/layout/app-sidebar-layout";

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var resolved = document.cookie.match(/theme-resolved=([^;]+)/);
                  var preference = document.cookie.match(/theme-preference=([^;]+)/);
                  preference = preference ? preference[1] : 'system';
                  var theme = resolved ? resolved[1] : null;
                  if (!theme || (theme !== 'light' && theme !== 'dark')) {
                    if (preference === 'system') {
                      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                    } else {
                      theme = preference;
                    }
                  }
                  var doc = document.documentElement;
                  doc.classList.remove('light', 'dark');
                  doc.classList.add(theme);
                  doc.style.backgroundColor = theme === 'dark' ? 'rgb(2 6 23)' : 'rgb(248 250 252)';
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <SessionProvider>
        <QueryProvider>
          <ThemeProvider>
            <PostHogIdentifier />
            <AppSidebarLayout>
              {children}
            </AppSidebarLayout>
          </ThemeProvider>
        </QueryProvider>
      </SessionProvider>
    </>
  );
}
