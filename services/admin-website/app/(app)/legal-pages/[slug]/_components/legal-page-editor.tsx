"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { useLegalPage, useUpdateLegalPage } from "@/hooks/use-legal-pages";
import { TiptapToolbar } from "@/components/tiptap-toolbar";

const locales = [
  { value: "fr", label: "Francais" },
  { value: "en", label: "English" },
] as const;

interface LegalPageEditorProps {
  slug: string;
}

export function LegalPageEditor({ slug }: LegalPageEditorProps) {
  const [activeLocale, setActiveLocale] = useState("fr");
  const [title, setTitle] = useState("");
  const [hasLoadedPage, setHasLoadedPage] = useState<string | null>(null);
  const { data: page, isLoading } = useLegalPage(slug, activeLocale);
  const updateMutation = useUpdateLegalPage();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Underline,
    ],
    content: "",
  });

  const pageKey = page ? `${page.slug}-${page.locale}` : null;
  if (editor && pageKey && pageKey !== hasLoadedPage) {
    setTitle(page?.title ?? "");
    editor.commands.setContent(page?.content ?? "");
    setHasLoadedPage(pageKey);
  } else if (editor && !page && !isLoading && hasLoadedPage !== "empty") {
    setTitle("");
    editor.commands.setContent("");
    setHasLoadedPage("empty");
  }

  function handleSave() {
    if (!editor) return;
    updateMutation.mutate({
      slug,
      locale: activeLocale,
      title,
      content: editor.getHTML(),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Locale tabs */}
      <div className="flex gap-2">
        {locales.map((locale) => (
          <button
            key={locale.value}
            type="button"
            onClick={() => setActiveLocale(locale.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeLocale === locale.value
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            {locale.label}
          </button>
        ))}
      </div>

      {/* Title input */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Titre de la page"
        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500"
      />

      {/* Editor */}
      <div className="card-surface overflow-hidden">
        {editor && <TiptapToolbar editor={editor} />}
        <div className="tiptap-editor">
          {isLoading ? (
            <div className="flex min-h-[400px] items-center justify-center text-sm text-slate-400">
              Chargement...
            </div>
          ) : (
            <EditorContent editor={editor} />
          )}
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          {updateMutation.isPending ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </div>
  );
}

