'use client';

import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useWedding, useInvalidateWedding } from '@/hooks/use-wedding';
import { completeSetup } from '@actions/wedding';

type SetupPopoverContextType = {
  open: () => void;
};

const SetupPopoverContext = createContext<SetupPopoverContextType | null>(null);

export function useSetupPopover() {
  const ctx = useContext(SetupPopoverContext);
  if (!ctx) throw new Error('useSetupPopover must be used within SetupPopoverProvider');
  return ctx;
}

function parseCoupleNames(weddingName: string) {
  const parts = weddingName.split(' & ');
  if (parts.length === 2) return { firstName: parts[0], partnerName: parts[1] };
  return { firstName: '', partnerName: '' };
}

function SetupModal({ onClose }: { onClose: () => void }) {
  const { data: wedding } = useWedding();
  const { invalidateAll } = useInvalidateWedding();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const initialized = useRef(false);

  const [firstName, setFirstName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    if (!wedding || initialized.current) return;
    const existing = parseCoupleNames(wedding.name);
    setFirstName(existing.firstName);
    setPartnerName(existing.partnerName);
    setDate(wedding.weddingDate ? new Date(wedding.weddingDate).toISOString().split('T')[0] : '');
    setLocation(wedding.location ?? '');
    initialized.current = true;
  }, [wedding]);

  const isValid = firstName.trim().length > 0 && partnerName.trim().length > 0;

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
      onClose();
    } catch (err) {
      console.error('Failed to update setup:', err);
      setSubmitError("Impossible d'enregistrer pour le moment. Réessayez dans quelques secondes.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-white/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-cream-50 p-8 shadow-xlarge">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-neutral-900">Votre mariage</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title="Fermer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <p className="mt-1.5 text-sm text-neutral-500">
          Ces informations nous permettent de créer votre espace Junea.
        </p>

        <form onSubmit={handleSubmit} className="mt-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-first-name" className="mb-1.5 block text-sm font-medium text-neutral-700">
                Votre prénom
              </label>
              <input
                type="text"
                id="edit-first-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Entrez votre prénom"
                className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                required
              />
            </div>
            <div>
              <label htmlFor="edit-partner-name" className="mb-1.5 block text-sm font-medium text-neutral-700">
                Prénom de votre moitié
              </label>
              <input
                type="text"
                id="edit-partner-name"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="Entrez le prénom de votre moitié"
                className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                required
              />
            </div>
            <div>
              <label htmlFor="edit-date" className="mb-1.5 block text-sm font-medium text-neutral-700">
                Date du mariage <span className="font-normal text-neutral-400">(facultatif)</span>
              </label>
              <input
                type="date"
                id="edit-date"
                lang="fr-FR"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#E5DFD1] bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              />
            </div>
            <div>
              <label htmlFor="edit-location" className="mb-1.5 block text-sm font-medium text-neutral-700">
                Lieu du mariage <span className="font-normal text-neutral-400">(facultatif)</span>
              </label>
              <input
                type="text"
                id="edit-location"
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
          {submitError && <p className="mt-3 text-center text-sm text-red-500">{submitError}</p>}

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="mt-4 w-full rounded-full bg-[#FF8183] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#ff6e70] disabled:opacity-50"
          >
            {isSubmitting ? 'Enregistrement...' : 'Mettre à jour'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function SetupPopoverProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SetupPopoverContext.Provider value={{ open: () => setIsOpen(true) }}>
      {children}
      {isOpen && <SetupModal onClose={() => setIsOpen(false)} />}
    </SetupPopoverContext.Provider>
  );
}
