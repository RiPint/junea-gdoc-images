"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { TiptapToolbar } from "@/components/tiptap-toolbar";

interface FaqItemCardProps {
  item: { id: string; question: string; answer: string };
  onFieldChange: (id: string, field: "question" | "answer", value: string) => void;
  onSave: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  dirty: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isBusy: boolean;
}

const extensions = [
  StarterKit,
  Link.configure({ openOnClick: false }),
  Underline,
];

export function FaqItemCard({
  item,
  onFieldChange,
  onSave,
  onDelete,
  onMoveUp,
  onMoveDown,
  dirty,
  canMoveUp,
  canMoveDown,
  isBusy,
}: FaqItemCardProps) {
  const questionEditor = useEditor({
    extensions,
    content: item.question,
    onUpdate: ({ editor }) => onFieldChange(item.id, "question", editor.getHTML()),
  });

  const answerEditor = useEditor({
    extensions,
    content: item.answer,
    onUpdate: ({ editor }) => onFieldChange(item.id, "answer", editor.getHTML()),
  });

  return (
    <div className={`card-surface flex flex-col gap-4 p-5 ${dirty ? "ring-1 ring-amber-300 dark:ring-amber-700" : ""}`}>
      <div className="flex items-start gap-3">
        {/* Position controls */}
        <div className="flex flex-col gap-0.5 pt-1">
          <button
            onClick={onMoveUp}
            disabled={!canMoveUp || isBusy}
            title="Monter"
            className="flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <span className="material-symbols-outlined text-[18px]">keyboard_arrow_up</span>
          </button>
          <button
            onClick={onMoveDown}
            disabled={!canMoveDown || isBusy}
            title="Descendre"
            className="flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
          </button>
        </div>

        {/* Editors */}
        <div className="flex flex-1 flex-col gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
              Question
            </label>
            <div className="card-surface overflow-hidden">
              {questionEditor && <TiptapToolbar editor={questionEditor} />}
              <div className="tiptap-compact">
                <EditorContent editor={questionEditor} />
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
              Réponse
            </label>
            <div className="card-surface overflow-hidden">
              {answerEditor && <TiptapToolbar editor={answerEditor} />}
              <div className="tiptap-compact tiptap-compact--tall">
                <EditorContent editor={answerEditor} />
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-1 pt-1">
          {dirty && (
            <button
              onClick={onSave}
              disabled={isBusy}
              title="Enregistrer"
              className="flex h-7 w-7 items-center justify-center rounded text-emerald-600 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
            >
              <span className="material-symbols-outlined text-[18px]">check</span>
            </button>
          )}
          <button
            onClick={onDelete}
            disabled={isBusy}
            title="Supprimer"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}
