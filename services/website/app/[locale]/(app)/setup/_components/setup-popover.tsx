"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "@/i18n/routing";
import { useWedding, useInvalidateWedding } from "@/hooks/use-wedding";
import { completeSetup } from "@actions/wedding";

function parseCoupleNames(weddingName: string): { firstName: string; partnerName: string } {
  const parts = weddingName.split(" & ");
  if (parts.length === 2) {
    return { firstName: parts[0], partnerName: parts[1] };
  }
  return { firstName: "", partnerName: "" };
}

export function SetupPopover() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: wedding, isLoading } = useWedding();
  const { invalidateAll } = useInvalidateWedding();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const hasInitializedFromWedding = useRef(false);

  const isEditing = wedding?.setupCompleted === true;

  const [firstName, setFirstName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    if (!wedding?.setupCompleted || hasInitializedFromWedding.current) {
      return;
    }

    const existing = parseCoupleNames(wedding.name);
    setFirstName(existing.firstName);
    setPartnerName(existing.partnerName);
    setDate(wedding.weddingDate ? new Date(wedding.weddingDate).toISOString().split("T")[0] : "");
    setLocation(wedding.location ?? "");
    hasInitializedFromWedding.current = true;
  }, [wedding]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-sm">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
      </div>
    );
  }

  const isValid = firstName.trim().length > 0 && partnerName.trim().length > 0;

  function handleClose() {
    router.push("/");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await completeSetup({
        firstName: firstName.trim(),
        partnerName: partnerName.trim(),
        weddingDate: date ? new Date(date) : null,
        location: location.trim() || null,
      });
      await invalidateAll();
      const homePath = pathname.startsWith("/en") ? "/en" : "/";
      window.location.replace(homePath);
    } catch (err) {
      console.error("Failed to complete setup:", err);
      setSubmitError("Impossible d'enregistrer pour le moment. Réessayez dans quelques secondes.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-white/60 backdrop-blur-sm"
        onClick={isEditing ? handleClose : undefined}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-cream-50 p-8 shadow-xlarge animate-[fadeIn_150ms_ease-out]">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-neutral-900">
            Votre mariage
          </h2>
          {isEditing && (
            <button
              onClick={handleClose}
              className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
              title="Fermer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>
        <p className="mt-1.5 text-sm text-neutral-500">
          Ces informations nous permettent de créer votre espace Junea.
        </p>

        <form onSubmit={handleSubmit} className="mt-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="setup-first-name"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Votre prénom
              </label>
              <input
                type="text"
                id="setup-first-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Entrez votre prénom"
                className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="setup-partner-name"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Prénom de votre moitié
              </label>
              <input
                type="text"
                id="setup-partner-name"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="Entrez le prénom de votre moitié"
                className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="setup-date"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Date du mariage{" "}
                <span className="font-normal text-neutral-400">(facultatif)</span>
              </label>
              <input
                type="date"
                id="setup-date"
                lang="fr-FR"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              />
            </div>

            <div>
              <label
                htmlFor="setup-location"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Lieu du mariage{" "}
                <span className="font-normal text-neutral-400">(facultatif)</span>
              </label>
              <input
                type="text"
                id="setup-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ville, région ou nom du lieu."
                className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              />
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-neutral-400">
            Rien n&apos;est définitif, vous pourrez tout modifier plus tard.
          </p>
          {submitError && (
            <p className="mt-3 text-center text-sm text-red-500">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="mt-4 w-full rounded-full bg-[#FF8183] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#ff6e70] disabled:opacity-50"
          >
            {isSubmitting
              ? "Enregistrement..."
              : isEditing
                ? "Mettre à jour"
                : "Configurer mon espace mariage"}
          </button>
        </form>
      </div>
    </div>
  );
}
