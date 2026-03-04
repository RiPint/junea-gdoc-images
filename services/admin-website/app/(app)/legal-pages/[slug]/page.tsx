import { Suspense } from "react";
import { LegalPageEditor } from "./_components/legal-page-editor";

const slugLabels: Record<string, string> = {
  mentions_legales: "Mentions légales",
  cgu: "CGU",
  cgv: "CGV",
  privacy_policy: "Politique de confidentialité",
};

export function generateStaticParams() {
  return [{ slug: "0" }];
}

export default async function LegalPageEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = slugLabels[slug] ?? slug;

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-12 text-slate-500 dark:text-slate-400">
          Chargement...
        </div>
      }
    >
      <div className="flex flex-col gap-6 p-8">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
            Modifier le contenu de cette page légale
          </p>
        </div>
        <LegalPageEditor slug={slug} />
      </div>
    </Suspense>
  );
}
