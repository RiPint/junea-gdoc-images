"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocale } from "next-intl";

type LegalPageData = {
  title: string;
  content: string;
  updatedAt: string;
};

type LegalPageDialogProps = {
  slug: string;
  trigger: ReactNode;
};

export function LegalPageDialog({ slug, trigger }: LegalPageDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<LegalPageData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const locale = useLocale();

  const handleClose = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  async function handleOpen() {
    setIsOpen(true);

    if (data) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/api/legal-pages/${slug}?locale=${locale}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <button type="button" onClick={handleOpen}>
        {trigger}
      </button>

      {isOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-label={data?.title}>
            <div
              className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
              onClick={handleClose}
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-2xl w-full max-h-[80vh] overflow-y-auto rounded-2xl bg-white p-8 shadow-xlarge animate-[fadeIn_100ms_ease-out]">
              <button
                type="button"
                onClick={handleClose}
                title="Fermer"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
              >
                <span className="material-symbols-outlined">close</span>
              </button>

              {isLoading && (
                <div className="flex items-center justify-center py-16">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
                </div>
              )}

              {!isLoading && data && (
                <>
                  <h1 className="mb-6 pr-8 text-2xl font-bold tracking-tight">
                    {data.title}
                  </h1>
                  <div
                    className="legal-content"
                    dangerouslySetInnerHTML={{ __html: data.content }}
                  />
                </>
              )}

              {!isLoading && !data && (
                <p className="py-16 text-center text-neutral-500">
                  Contenu introuvable.
                </p>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
