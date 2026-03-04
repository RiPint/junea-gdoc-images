import { FaqEditor } from "./_components/faq-editor";

export default function FaqPage() {
  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900 dark:text-white">
          FAQ
        </h1>
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
          Gestion des questions fréquentes affichées sur le site
        </p>
      </div>
      <FaqEditor />
    </div>
  );
}
