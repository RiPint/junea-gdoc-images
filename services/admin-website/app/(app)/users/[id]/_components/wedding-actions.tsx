"use client";

import { useState } from "react";
import { useSuspendWedding, useDeleteWedding } from "@/hooks/use-weddings";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function WeddingActions({ weddingId, status, organizerId }: {
  weddingId: string; status: "active" | "suspended"; organizerId: string;
}) {
  const [showSuspend, setShowSuspend] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const suspendMutation = useSuspendWedding(weddingId);
  const deleteMutation = useDeleteWedding(weddingId, organizerId);

  const isSuspended = status === "suspended";

  return (
    <>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setShowSuspend(true)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
            isSuspended
              ? "text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
              : "text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {isSuspended ? "check_circle" : "block"}
          </span>
          {isSuspended ? "R\u00e9activer" : "Suspendre"}
        </button>

        <button
          type="button"
          onClick={() => setShowDelete(true)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
          Supprimer
        </button>
      </div>

      <ConfirmDialog
        open={showSuspend}
        onClose={() => setShowSuspend(false)}
        onConfirm={() => {
          suspendMutation.mutate(isSuspended ? "active" : "suspended", {
            onSuccess: () => setShowSuspend(false),
          });
        }}
        title={isSuspended ? "R\u00e9activer le mariage" : "Suspendre le mariage"}
        description={
          isSuspended
            ? "Le mariage redeviendra actif et visible pour les utilisateurs."
            : "Le mariage sera suspendu et le site ne sera plus accessible."
        }
        confirmLabel={isSuspended ? "R\u00e9activer" : "Suspendre"}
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
        description="Cette action est irr\u00e9versible. Le mariage sera d\u00e9finitivement supprim\u00e9."
        confirmLabel="Supprimer"
        variant="destructive"
        loading={deleteMutation.isPending}
      />
    </>
  );
}
