import type { ReactNode } from "react";

// The root layout is required for the i18n setup
// The actual html/body tags are in [locale]/layout.tsx
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
