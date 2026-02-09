'use client';

import { createContext, useContext, useCallback, type ReactNode } from 'react';

type EditModeContextType = {
  isEditMode: boolean;
  isOwner: boolean;
  onFieldUpdate: (sectionId: string, fieldPath: string, value: string) => void;
};

const EditModeContext = createContext<EditModeContextType>({
  isEditMode: false,
  isOwner: false,
  onFieldUpdate: () => {},
});

export function useEditMode() {
  return useContext(EditModeContext);
}

type EditModeProviderProps = {
  children: ReactNode;
  isEditMode: boolean;
  isOwner: boolean;
};

export function EditModeProvider({ 
  children, 
  isEditMode, 
  isOwner,
}: EditModeProviderProps) {
  
  const onFieldUpdate = useCallback((sectionId: string, fieldPath: string, value: string) => {
    // Send update to parent (builder) via postMessage if in iframe
    if (window !== window.parent) {
      window.parent.postMessage({
        type: 'FIELD_UPDATE',
        sectionId,
        fieldPath,
        value,
      }, '*');
    }
    
    // If we're the owner viewing directly (not in iframe), we could also:
    // - Call an API to save immediately
    // - Or store in local state and show a "save" button
    // For now, we'll rely on postMessage for the builder preview
    // and direct API calls could be added later for owner direct editing
    
    console.log('Field update:', { sectionId, fieldPath, value });
  }, []);

  return (
    <EditModeContext.Provider value={{ isEditMode, isOwner, onFieldUpdate }}>
      {children}
    </EditModeContext.Provider>
  );
}
