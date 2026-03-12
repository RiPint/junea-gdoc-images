"use client";

import { useState, useMemo } from "react";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { updateGuest } from "@actions/guests";
import { useGuest, useInvalidateGuests, useOptimisticGuestUpdate } from "@/hooks/use-guests";
import { GuestForm } from "../../../_components/guest-form";

type EditGuestPopoverProps = {
  guestId: string;
};

export function EditGuestPopover({ guestId }: EditGuestPopoverProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("guests");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: guest, isLoading } = useGuest(guestId);
  const { invalidateAll } = useInvalidateGuests();
  const { updateGuest: optimisticUpdateGuest } = useOptimisticGuestUpdate();

  // Preserve search params when navigating back
  const guestsHref = useMemo(() => {
    const params = searchParams.toString();
    return params ? `/guests?${params}` : "/guests";
  }, [searchParams]);

  function handleClose() {
    router.push(guestsHref);
  }

  async function handleSubmit(formData: {
    name: string;
    email: string;
    telephone: string;
    address: string;
    table: string;
    menuId: string | null;
  }) {
    setIsSubmitting(true);

    // Optimistic update - instantly update the UI
    optimisticUpdateGuest(guestId, {
      name: formData.name,
      email: formData.email || null,
      telephone: formData.telephone || null,
      address: formData.address || null,
      table: formData.table || null,
      menuId: formData.menuId,
    });

    // Navigate immediately (fire and forget pattern)
    handleClose();

    // Fire and forget - update in background
    updateGuest(guestId, formData)
      .then(() => invalidateAll())
      .catch((err) => {
        console.error("Failed to update guest:", err);
        invalidateAll();
      });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xlarge animate-[fadeIn_100ms_ease-out]">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-neutral-900">
            {t("form.edit_title")}
          </h2>
          <button
            onClick={handleClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title={t("form.cancel")}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-16 animate-pulse rounded-lg bg-cream-100" />
            <div className="h-16 animate-pulse rounded-lg bg-cream-100" />
            <div className="h-16 animate-pulse rounded-lg bg-cream-100" />
            <div className="h-16 animate-pulse rounded-lg bg-cream-100" />
          </div>
        ) : guest ? (
          <GuestForm
            initialData={{
              name: guest.name || "",
              email: guest.email || "",
              telephone: guest.telephone || "",
              address: guest.address || "",
              table: guest.table || "",
              menuId: guest.menuId || null,
            }}
            onSubmit={handleSubmit}
            onCancel={handleClose}
            isSubmitting={isSubmitting}
            submitLabel={t("form.save")}
            submittingLabel={t("form.saving")}
          />
        ) : (
          <div className="text-center text-neutral-500">
            {t("errors.guest_not_found")}
          </div>
        )}
      </div>
    </div>
  );
}
