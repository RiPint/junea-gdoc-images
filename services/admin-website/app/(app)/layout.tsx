import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/theme-provider/theme-provider";
import { QueryProvider } from "@/providers/query-provider";
import { AppSidebarLayout } from "@/components/layout/app-sidebar-layout";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <QueryProvider>
        <ThemeProvider>
          <AppSidebarLayout>
            {children}
          </AppSidebarLayout>
        </ThemeProvider>
      </QueryProvider>
    </SessionProvider>
  );
}
