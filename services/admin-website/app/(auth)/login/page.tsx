import { Suspense } from "react";
import { AuthControls } from "@/components/auth-controls/auth-controls";
import { ThemeSwitcher } from "@/components/theme-switcher/theme-switcher";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-sm space-y-6 px-6">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 dark:bg-slate-100">
            <span className="text-lg font-bold text-white dark:text-slate-900">J</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Junea Admin
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Connectez-vous pour accéder au panneau d&apos;administration
          </p>
        </div>
        <Suspense fallback={<div className="h-10 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />}>
          <AuthControls />
        </Suspense>
        <div className="flex justify-center">
          <ThemeSwitcher />
        </div>
      </div>
    </main>
  );
}
