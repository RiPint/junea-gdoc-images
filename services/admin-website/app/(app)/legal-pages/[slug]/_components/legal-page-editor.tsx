"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { useLegalPage, useUpdateLegalPage } from "@/hooks/use-legal-pages";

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
        {editor && <Toolbar editor={editor} />}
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

function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;

  const buttons = [
    { action: () => editor.chain().focus().toggleBold().run(), icon: "format_bold", title: "Gras", active: editor.isActive("bold") },
    { action: () => editor.chain().focus().toggleItalic().run(), icon: "format_italic", title: "Italique", active: editor.isActive("italic") },
    { action: () => editor.chain().focus().toggleUnderline().run(), icon: "format_underlined", title: "Souligne", active: editor.isActive("underline") },
    { action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), icon: "format_h2", title: "Titre 2", active: editor.isActive("heading", { level: 2 }) },
    { action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), icon: "format_h3", title: "Titre 3", active: editor.isActive("heading", { level: 3 }) },
    { action: () => editor.chain().focus().toggleBulletList().run(), icon: "format_list_bulleted", title: "Liste a puces", active: editor.isActive("bulletList") },
    { action: () => editor.chain().focus().toggleOrderedList().run(), icon: "format_list_numbered", title: "Liste numerotee", active: editor.isActive("orderedList") },
    { action: () => { const url = window.prompt("URL du lien"); if (url) editor.chain().focus().setLink({ href: url }).run(); }, icon: "link", title: "Lien", active: editor.isActive("link") },
    { action: () => editor.chain().focus().toggleBlockquote().run(), icon: "format_quote", title: "Citation", active: editor.isActive("blockquote") },
    { action: () => editor.chain().focus().undo().run(), icon: "undo", title: "Annuler", active: false },
    { action: () => editor.chain().focus().redo().run(), icon: "redo", title: "Retablir", active: false },
  ];

  return (
    <div className="flex flex-wrap gap-0.5 border-b border-slate-200 p-2 dark:border-slate-700">
      {buttons.map((btn) => (
        <button
          key={btn.icon}
          type="button"
          onClick={btn.action}
          title={btn.title}
          className={`rounded p-1.5 transition-colors ${
            btn.active
              ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">{btn.icon}</span>
        </button>
      ))}
    </div>
  );
}
