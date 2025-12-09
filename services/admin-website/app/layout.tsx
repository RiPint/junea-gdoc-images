import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthKitProvider } from '@workos-inc/authkit-nextjs/components';
import { ThemeProvider } from '@/components/theme-provider/theme-provider';
import "./globals.css";

export const metadata: Metadata = {
  title: "Junea Admin",
  description: "Administrative tools for Junea"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var preference = localStorage.getItem('theme-preference');
                  var theme = preference;
                  if (!preference || preference === 'system') {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.classList.add(theme);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen">
        <AuthKitProvider>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </AuthKitProvider>
      </body>
    </html>
  );
}
