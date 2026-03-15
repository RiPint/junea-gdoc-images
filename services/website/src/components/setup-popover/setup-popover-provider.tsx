'use client';

import { createContext, useContext, useState } from 'react';
import { WeddingForm } from '@/components/wedding-form/wedding-form';

type SetupPopoverContextType = {
  open: () => void;
};

const noop: SetupPopoverContextType = { open: () => {} };
const SetupPopoverContext = createContext<SetupPopoverContextType>(noop);

export function useSetupPopover() {
  return useContext(SetupPopoverContext);
}

function SetupModal({ onClose }: { onClose: () => void }) {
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

        <div className="mt-6">
          <WeddingForm onSuccess={onClose} />
        </div>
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
