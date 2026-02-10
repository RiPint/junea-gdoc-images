import { Suspense } from "react";
import { UserDetail } from "./_components/user-detail";

export function generateStaticParams() {
  return [{ id: "0" }];
}

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-12 text-slate-500 dark:text-slate-400">
          Chargement...
        </div>
      }
    >
      <UserDetail id={id} />
    </Suspense>
  );
}
