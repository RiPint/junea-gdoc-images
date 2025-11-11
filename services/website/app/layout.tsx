import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthKitProvider } from '@workos-inc/authkit-nextjs/components';
import "./globals.css";

export const metadata: Metadata = {
  title: "Junea",
  description: "The public website for Junea"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthKitProvider>{children}</AuthKitProvider>
      </body>
  </html>
  );
}
