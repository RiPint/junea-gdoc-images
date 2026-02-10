"use client";

import { useState } from "react";
import Link from "next/link";
import { useSuspendWedding, useDeleteWedding } from "@/hooks/use-weddings";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type WeddingActionsProps = {
  id: string;
  status: "active" | "suspended";
  organizerId: string | null;
};

export function WeddingActions({ id, status, organizerId }: WeddingActionsProps) {
  const [showSuspend, setShowSuspend] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const suspendMutation = useSuspendWedding(id);
  const deleteMutation = useDeleteWedding(id);

  const isSuspended = status === "suspended";

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowSuspend(true)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            isSuspended
              ? "text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
              : "text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {isSuspended ? "check_circle" : "block"}
          </span>
          {isSuspended ? "Réactiver" : "Suspendre"}
        </button>

        <button
          type="button"
          onClick={() => setShowDelete(true)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
          Supprimer
        </button>

        {organizerId && (
          <Link
            href={`/users/${organizerId}`}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950"
          >
            <span className="material-symbols-outlined text-[18px]">mail</span>
            Contacter
          </Link>
        )}
      </div>

      <ConfirmDialog
        open={showSuspend}
        onClose={() => setShowSuspend(false)}
        onConfirm={() => {
          suspendMutation.mutate(isSuspended ? "active" : "suspended", {
            onSuccess: () => setShowSuspend(false),
          });
        }}
        title={isSuspended ? "Réactiver le mariage" : "Suspendre le mariage"}
        description={
          isSuspended
            ? "Le mariage redeviendra actif et visible pour les utilisateurs."
            : "Le mariage sera suspendu. Il restera visible mais sera marqué comme suspendu."
        }
        confirmLabel={isSuspended ? "Réactiver" : "Suspendre"}
        variant={isSuspended ? "default" : "warning"}
        loading={suspendMutation.isPending}
      />

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => {
          deleteMutation.mutate(undefined, {
            onSuccess: () => setShowDelete(false),
          });
        }}
        title="Supprimer le mariage"
        description="Cette action est irréversible. Le mariage sera définitivement supprimé."
        confirmLabel="Supprimer"
        variant="destructive"
        loading={deleteMutation.isPending}
      />
    </>
  );
}
