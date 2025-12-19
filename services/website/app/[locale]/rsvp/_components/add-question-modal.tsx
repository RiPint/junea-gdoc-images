'use client';

import { useState } from 'react';
import { FieldType, generateId } from './rsvp-types';

type FieldInput = {
  id: string;
  type: FieldType;
  placeholder: string;
  required: boolean;
};

type AddQuestionModalProps = {
  onClose: () => void;
  onAdd: (title: string, fields: Array<{ type: FieldType; placeholder: string; required: boolean }>) => void;
};

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'Texte',
  number: 'Nombre',
  yes_no: 'Oui / Non',
  date: 'Date',
};

export function AddQuestionModal({ onClose, onAdd }: AddQuestionModalProps) {
  const [title, setTitle] = useState('');
  const [fields, setFields] = useState<FieldInput[]>([
    { id: generateId(), type: 'text', placeholder: '', required: true },
  ]);

  function handleAddField() {
    setFields([...fields, { id: generateId(), type: 'text', placeholder: '', required: true }]);
  }

  function handleRemoveField(id: string) {
    if (fields.length > 1) {
      setFields(fields.filter((f) => f.id !== id));
    }
  }

  function handleFieldChange(id: string, updates: Partial<FieldInput>) {
    setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim() && fields.every((f) => f.placeholder.trim())) {
      onAdd(
        title.trim(),
        fields.map((f) => ({
          type: f.type,
          placeholder: f.placeholder.trim(),
          required: f.required,
        }))
      );
    }
  }

  const isValid = title.trim() && fields.every((f) => f.placeholder.trim());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div className="relative bg-cream-50 rounded-2xl w-[480px] max-h-[90vh] overflow-hidden shadow-xlarge">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DFD1]">
          <h3 className="text-lg font-bold text-neutral-900">Ajouter une question</h3>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-cream-100 rounded transition-colors"
            title="Fermer"
          >
            <span className="material-symbols-outlined text-[20px] text-neutral-900">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-900">
              Titre de la section
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Allergies alimentaires"
              className="w-full px-3 py-2.5 bg-white border border-[#E5DFD1] rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-300"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-neutral-900">
              Champs
            </label>
            
            {fields.map((field, index) => (
              <div key={field.id} className="p-4 bg-white rounded-xl border border-[#E5DFD1] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-500">Champ {index + 1}</span>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveField(field.id)}
                      className="p-1 hover:bg-cream-100 rounded transition-colors"
                      title="Supprimer ce champ"
                    >
                      <span className="material-symbols-outlined text-[16px] text-neutral-500">delete</span>
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-500">Type</label>
                    <select
                      value={field.type}
                      onChange={(e) => handleFieldChange(field.id, { type: e.target.value as FieldType })}
                      className="w-full px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-lg text-sm text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-300"
                    >
                      {Object.entries(FIELD_TYPE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-500">Obligatoire</label>
                    <button
                      type="button"
                      onClick={() => handleFieldChange(field.id, { required: !field.required })}
                      className={`w-full px-2.5 py-2 border rounded-lg text-sm font-medium transition-colors ${
                        field.required 
                          ? 'bg-neutral-900 text-white border-neutral-900' 
                          : 'bg-cream-50 text-neutral-500 border-[#E5DFD1]'
                      }`}
                    >
                      {field.required ? 'Oui' : 'Non'}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs text-neutral-500">Texte du champ (placeholder)</label>
                  <input
                    type="text"
                    value={field.placeholder}
                    onChange={(e) => handleFieldChange(field.id, { placeholder: e.target.value })}
                    placeholder="Ex: Avez-vous des allergies ?"
                    className="w-full px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
                  />
                </div>
              </div>
            ))}
            
            <button
              type="button"
              onClick={handleAddField}
              className="w-full py-2.5 border border-dashed border-[#E5DFD1] rounded-xl text-sm font-medium text-neutral-500 hover:bg-cream-100/50 transition-colors"
            >
              + Ajouter un champ
            </button>
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E5DFD1]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-cream-100 rounded-lg transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className="px-4 py-2 bg-neutral-900 text-white text-sm font-medium rounded-lg hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Ajouter la question
          </button>
        </div>
      </div>
    </div>
  );
}
