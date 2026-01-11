import { Suspense, type ReactNode } from "react";

function PublicLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  );
}

export default function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <Suspense fallback={<PublicLoadingFallback />}>{children}</Suspense>;
}
