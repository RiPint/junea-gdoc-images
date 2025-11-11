import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthKitProvider } from '@workos-inc/authkit-nextjs/components';
import { PostHogIdentifier } from './providers/posthog-provider';
import "./globals.css";

export const metadata: Metadata = {
  title: "Junea",
  description: "The public website for Junea"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthKitProvider>
          <PostHogIdentifier />
          {children}
        </AuthKitProvider>
      </body>
  </html>
  );
}
