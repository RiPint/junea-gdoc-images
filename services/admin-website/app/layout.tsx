import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthKitProvider } from '@workos-inc/authkit-nextjs/components';
import "./globals.css";

export const metadata: Metadata = {
  title: "Junea Admin",
  description: "Administrative tools for Junea"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950">
        <AuthKitProvider>
          {children}
        </AuthKitProvider>
      </body>
    </html>
  );
}
