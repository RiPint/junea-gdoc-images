"use client";

import { useState } from "react";
import {
  useFaqItems,
  useCreateFaqItem,
  useUpdateFaqItem,
  useDeleteFaqItem,
  useReorderFaqItems,
  usePublishStatus,
  usePublishFaq,
} from "@/hooks/use-faq-items";

const LOCALES = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
] as const;

export function FaqEditor() {
  const [activeLocale, setActiveLocale] = useState("fr");
  const { data: items, isLoading } = useFaqItems(activeLocale);
  const createMutation = useCreateFaqItem();
  const updateMutation = useUpdateFaqItem();
  const deleteMutation = useDeleteFaqItem();
  const reorderMutation = useReorderFaqItems();
  const { data: publishStatus } = usePublishStatus();
  const publishMutation = usePublishFaq();

  const [editState, setEditState] = useState<Record<string, { question: string; answer: string }>>({});
  const [isSaving, setIsSaving] = useState(false);

  function getEditValue(item: { id: string; question: string; answer: string }) {
    return editState[item.id] ?? { question: item.question, answer: item.answer };
  }

  function setFieldValue(id: string, field: "question" | "answer", value: string, original: { question: string; answer: string }) {
    setEditState((prev) => ({
      ...prev,
      [id]: { ...original, ...prev[id], [field]: value },
    }));
  }

  function isDirty(item: { id: string; question: string; answer: string }) {
    const edit = editState[item.id];
    if (!edit) return false;
    return edit.question !== item.question || edit.answer !== item.answer;
  }

  const hasUnsavedEdits = items?.some((item) => isDirty(item)) ?? false;

  async function saveAllEdits(): Promise<boolean> {
    if (!items) return true;
    const dirtyItems = items.filter((item) => isDirty(item));
    if (dirtyItems.length === 0) return true;

    setIsSaving(true);
    try {
      for (const item of dirtyItems) {
        const edit = getEditValue(item);
        await updateMutation.mutateAsync({ id: item.id, question: edit.question, answer: edit.answer });
      }
      setEditState({});
      return true;
    } catch {
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  function handleSave(item: { id: string; question: string; answer: string }) {
    const edit = getEditValue(item);
    updateMutation.mutate(
      { id: item.id, question: edit.question, answer: edit.answer },
      {
        onSuccess: () => {
          setEditState((prev) => {
            const next = { ...prev };
            delete next[item.id];
            return next;
          });
        },
      },
    );
  }

  function handleAdd() {
    createMutation.mutate({
      locale: activeLocale,
      question: "Nouvelle question",
      answer: "Réponse...",
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Supprimer cette question ?")) return;
    deleteMutation.mutate(id);
  }

  function handleMove(index: number, direction: "up" | "down") {
    if (!items) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const reordered = [...items];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

    reorderMutation.mutate(
      reordered.map((item, i) => ({ id: item.id, position: i })),
    );
  }

  async function handlePublish() {
    const saved = await saveAllEdits();
    if (!saved) return;
    publishMutation.mutate();
  }

  function formatPublishedAt(iso: string) {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "à l'instant";
    if (diffMin < 60) return `il y a ${diffMin} min`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `il y a ${diffH}h`;
    return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  const isPublishable = hasUnsavedEdits || publishStatus?.hasUnpublishedChanges || !publishStatus?.publishedAt;
  const isBusy = isSaving || publishMutation.isPending;

  return (
    <div className="flex flex-col gap-6">
      {/* Publish bar */}
      <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-1 items-center gap-3">
          {hasUnsavedEdits ? (
            <>
              <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
              <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                Modifications non enregistrées
              </span>
            </>
          ) : !publishStatus?.publishedAt ? (
            <>
              <span className="inline-flex h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Non publié
              </span>
            </>
          ) : publishStatus.hasUnpublishedChanges ? (
            <>
              <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
              <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                Modifications non publiées
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                Publié
              </span>
            </>
          )}
          {publishStatus?.publishedAt && !hasUnsavedEdits && (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Dernière publication : {formatPublishedAt(publishStatus.publishedAt)}
            </span>
          )}
        </div>
        <button
          onClick={handlePublish}
          disabled={isBusy || !isPublishable}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <span className="material-symbols-outlined text-[16px]">publish</span>
          {isBusy ? "Publication..." : hasUnsavedEdits ? "Enregistrer et publier" : "Publier les FAQ"}
        </button>
      </div>

      {/* Locale tabs */}
      <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/50" style={{ width: "fit-content" }}>
        {LOCALES.map((loc) => (
          <button
            key={loc.value}
            onClick={() => {
              setActiveLocale(loc.value);
              setEditState({});
            }}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              activeLocale === loc.value
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {loc.label}
          </button>
        ))}
      </div>

      {/* Items list */}
      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
          Chargement...
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items?.map((item, index) => {
            const edit = getEditValue(item);
            const dirty = isDirty(item);

            return (
              <div
                key={item.id}
                className={`card-surface flex flex-col gap-4 p-5 ${dirty ? "ring-1 ring-amber-300 dark:ring-amber-700" : ""}`}
              >
                <div className="flex items-start gap-3">
                  {/* Position controls */}
                  <div className="flex flex-col gap-0.5 pt-1">
                    <button
                      onClick={() => handleMove(index, "up")}
                      disabled={index === 0 || reorderMutation.isPending}
                      title="Monter"
                      className="flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                    >
                      <span className="material-symbols-outlined text-[18px]">keyboard_arrow_up</span>
                    </button>
                    <button
                      onClick={() => handleMove(index, "down")}
                      disabled={index === (items?.length ?? 0) - 1 || reorderMutation.isPending}
                      title="Descendre"
                      className="flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                    >
                      <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
                    </button>
                  </div>

                  {/* Fields */}
                  <div className="flex flex-1 flex-col gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                        Question
                      </label>
                      <input
                        type="text"
                        value={edit.question}
                        onChange={(e) => setFieldValue(item.id, "question", e.target.value, item)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-slate-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                        Réponse
                      </label>
                      <textarea
                        value={edit.answer}
                        onChange={(e) => setFieldValue(item.id, "answer", e.target.value, item)}
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-slate-500"
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1 pt-1">
                    {dirty && (
                      <button
                        onClick={() => handleSave(item)}
                        disabled={updateMutation.isPending}
                        title="Enregistrer"
                        className="flex h-7 w-7 items-center justify-center rounded text-emerald-600 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
                      >
                        <span className="material-symbols-outlined text-[18px]">check</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deleteMutation.isPending}
                      title="Supprimer"
                      className="flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {items?.length === 0 && (
            <p className="text-sm text-slate-400 dark:text-slate-500">
              Aucune question pour cette langue.
            </p>
          )}

          {/* Add button */}
          <button
            onClick={handleAdd}
            disabled={createMutation.isPending}
            className="flex items-center gap-2 self-start rounded-lg border border-dashed border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-700 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-300"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Ajouter une question
          </button>
        </div>
      )}
    </div>
  );
}
