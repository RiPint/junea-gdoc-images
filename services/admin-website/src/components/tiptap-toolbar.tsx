"use client";

import type { useEditor } from "@tiptap/react";

interface TiptapToolbarProps {
  editor: ReturnType<typeof useEditor>;
}

export function TiptapToolbar({ editor }: TiptapToolbarProps) {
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
