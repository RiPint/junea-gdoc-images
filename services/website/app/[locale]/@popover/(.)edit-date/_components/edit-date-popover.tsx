"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useWedding, useInvalidateWedding } from "@/hooks/use-wedding";
import { updateWeddingDetails } from "@actions/wedding";

export function EditDatePopover() {
  const router = useRouter();
  const { data: wedding } = useWedding();
  const { invalidateAll } = useInvalidateWedding();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentDate = wedding?.weddingDate
    ? new Date(wedding.weddingDate).toISOString().split("T")[0]
    : "";

  const [date, setDate] = useState(currentDate);

  function handleClose() {
    const referrer = document.referrer;
    const hasInternalReferrer = referrer && referrer.includes(window.location.host);

    if (hasInternalReferrer) {
      router.back();
    } else {
      router.push("/");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await updateWeddingDetails({
        weddingDate: date ? new Date(date) : null,
      });
      invalidateAll();
      handleClose();
    } catch (err) {
      console.error("Failed to update date:", err);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-cream-50 p-6 shadow-xlarge animate-[fadeIn_100ms_ease-out]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-neutral-900">
            Date du mariage
          </h2>
          <button
            onClick={handleClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title="Fermer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label
              htmlFor="wedding-date"
              className="mb-2 block text-sm font-medium text-neutral-700"
            >
              Sélectionnez une date
            </label>
            <input
              type="date"
              id="wedding-date"
              lang="fr-FR"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-cream-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
            >
              {isSubmitting ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
