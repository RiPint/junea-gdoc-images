import { Suspense } from "react";
import { withAuth, signOut } from "@workos-inc/authkit-nextjs";

async function SignOutButton() {
  // If the user isn't signed in, they will be automatically redirected to AuthKit
  await withAuth({ ensureSignedIn: true });

  return (
    <form
      action={async () => {
        "use server";
        await signOut();
      }}
    >
      <button
        type="submit"
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        Sign out
      </button>
    </form>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-12 px-6 py-20">
      <div className="flex items-center justify-end">
        <Suspense fallback={<div className="h-10 w-20 animate-pulse rounded-lg bg-slate-100" />}>
          <SignOutButton />
        </Suspense>
      </div>
    </main>
  );
}
