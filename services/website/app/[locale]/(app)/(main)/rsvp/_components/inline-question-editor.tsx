'use client';

import { useState, useRef, useEffect } from 'react';
import type { QuestionType, RsvpTextField } from '@junea/database';
import type { RsvpTheme } from './rsvp-themes';
import type { Question } from './rsvp-types';
import { generateId } from './rsvp-types';

type InlineQuestionEditorProps = {
  question: Question;
  theme: RsvpTheme;
  headingFontClass: string;
  headingFontStyle?: React.CSSProperties;
  onSave: (updated: Question) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

const TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Choix multiple',
  single_choice: 'Choix unique',
  text: 'Texte',
};

type ChoiceOptionsEditorProps = {
  options: string[];
  onChange: (options: string[]) => void;
  type: 'single_choice' | 'multiple_choice';
  isDefault: boolean;
  showErrors: boolean;
  theme: RsvpTheme;
};

function ChoiceOptionsEditor({ options, onChange, type, isDefault, showErrors, theme }: ChoiceOptionsEditorProps) {
  return (
    <div className="space-y-1.5">
      {options.map((option, index) => (
        <div key={`opt-${index}`} className="flex items-center gap-2">
          <div className={`w-4 h-4 ${type === 'single_choice' ? 'rounded-full' : 'rounded'} border-2 border-neutral-300 flex-shrink-0`} />
          <input
            type="text"
            value={option}
            onChange={(e) => {
              const updated = [...options];
              updated[index] = e.target.value;
              onChange(updated);
            }}
            disabled={isDefault}
            placeholder={`Option ${index + 1}`}
            className={`flex-1 px-2.5 py-1.5 border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#FF696C]/30 ${theme.inputBackground} ${theme.inputBorder} ${showErrors && !option.trim() ? 'border-red-300 bg-red-50/50' : ''}`}
          />
          {!isDefault && options.length > 2 && (
            <button type="button" onClick={() => onChange(options.filter((_, i) => i !== index))} className="p-1 hover:bg-white/50 rounded transition-colors" title="Supprimer cette option">
              <span className="material-symbols-outlined text-[14px] text-neutral-400">close</span>
            </button>
          )}
        </div>
      ))}
      {!isDefault && (
        <button type="button" onClick={() => onChange([...options, `Option ${options.length + 1}`])} className="text-xs text-neutral-500 hover:text-neutral-700 transition-colors">
          + Ajouter une option
        </button>
      )}
    </div>
  );
}

type TextFieldsEditorProps = {
  textFields: RsvpTextField[];
  onChange: (fields: RsvpTextField[]) => void;
  isDefault: boolean;
  showErrors: boolean;
  theme: RsvpTheme;
};

function TextFieldsEditor({ textFields, onChange, isDefault, showErrors, theme }: TextFieldsEditorProps) {
  return (
    <div className="space-y-1.5">
      {textFields.map((tf, index) => (
        <div key={tf.id} className="flex items-center gap-2">
          <input
            type="text"
            value={tf.placeholder}
            onChange={(e) => {
              const updated = [...textFields];
              updated[index] = { ...tf, placeholder: e.target.value };
              onChange(updated);
            }}
            disabled={isDefault}
            placeholder="Texte du champ (placeholder)"
            className={`flex-1 px-2.5 py-2 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#FF696C]/30 ${theme.inputBackground} ${theme.inputBorder} ${showErrors && !tf.placeholder.trim() ? 'border-red-300 bg-red-50/50' : ''}`}
          />
          {!isDefault && textFields.length > 1 && (
            <button type="button" onClick={() => onChange(textFields.filter((_, i) => i !== index))} className="p-1 hover:bg-white/50 rounded transition-colors" title="Supprimer ce champ">
              <span className="material-symbols-outlined text-[14px] text-neutral-400">close</span>
            </button>
          )}
        </div>
      ))}
      {!isDefault && (
        <button type="button" onClick={() => onChange([...textFields, { id: generateId(), placeholder: '' }])} className="text-xs text-neutral-500 hover:text-neutral-700 transition-colors">
          + Ajouter un champ
        </button>
      )}
    </div>
  );
}

export function InlineQuestionEditor({ question, theme, headingFontClass, headingFontStyle, onSave, onCancel, onDelete }: InlineQuestionEditorProps) {
  const [title, setTitle] = useState(question.title);
  const [type, setType] = useState<QuestionType>(question.type);
  const [required, setRequired] = useState(question.required);
  const [options, setOptions] = useState<string[]>(question.options || ['Option 1', 'Option 2']);
  const [textFields, setTextFields] = useState(question.textFields || [{ id: generateId(), placeholder: '' }]);
  const [showErrors, setShowErrors] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const isDefault = question.isDefault === true;

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function handleTypeChange(newType: QuestionType) {
    setType(newType);
    setShowErrors(false);
    if (newType === 'text' && textFields.length === 0) {
      setTextFields([{ id: generateId(), placeholder: '' }]);
    }
    if ((newType === 'single_choice' || newType === 'multiple_choice') && options.length < 2) {
      setOptions(['Option 1', 'Option 2']);
    }
  }

  const isValid = !!title.trim() && (
    type === 'text'
      ? textFields.length >= 1 && textFields.every((tf) => tf.placeholder.trim())
      : options.length >= 2 && options.every((o) => o.trim())
  );

  function handleSave() {
    if (!isValid) {
      setShowErrors(true);
      return;
    }
    if (type === 'text') {
      onSave({ ...question, title: title.trim(), type, required, textFields, options: undefined });
    } else {
      onSave({ ...question, title: title.trim(), type, required, options: options.map((o) => o.trim()), textFields: undefined });
    }
  }

  return (
    <div className="w-full">
      <div className="pl-7 space-y-3">
        <input
          ref={titleRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre de la question"
          disabled={isDefault}
          className={`w-full px-2.5 py-2 border rounded-xl text-sm font-normal focus:outline-none focus:ring-2 focus:ring-[#FF696C]/30 focus:border-[#FF696C] ${theme.inputBackground} ${theme.inputBorder} ${headingFontClass} ${showErrors && !title.trim() ? 'border-red-300 bg-red-50/50' : ''}`}
          style={{ color: theme.headingColor, ...headingFontStyle }}
        />

        {!isDefault && (
          <select value={type} onChange={(e) => handleTypeChange(e.target.value as QuestionType)} className={`w-full px-2.5 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF696C]/30 ${theme.inputBackground} ${theme.inputBorder}`}>
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        )}

        {(type === 'single_choice' || type === 'multiple_choice') && (
          <ChoiceOptionsEditor options={options} onChange={setOptions} type={type} isDefault={isDefault} showErrors={showErrors} theme={theme} />
        )}

        {type === 'text' && (
          <TextFieldsEditor textFields={textFields} onChange={setTextFields} isDefault={isDefault} showErrors={showErrors} theme={theme} />
        )}

        {!isDefault && (
          <label className="flex items-center gap-2 cursor-pointer">
            <button type="button" role="switch" aria-checked={required} onClick={() => setRequired(!required)} className={`relative w-8 h-[18px] rounded-full transition-colors ${required ? 'bg-[#FF696C]' : 'bg-neutral-300'}`}>
              <span className={`absolute top-[2px] left-[2px] w-[14px] h-[14px] rounded-full bg-white transition-transform ${required ? 'translate-x-[14px]' : ''}`} />
            </button>
            <span className="text-xs text-neutral-600">Obligatoire</span>
          </label>
        )}

        {showErrors && !isValid && (
          <p className="text-xs text-red-500">Veuillez remplir tous les champs</p>
        )}

        <div className="flex items-center justify-between pt-1">
          <div>
            {onDelete && !isDefault && (
              <button type="button" onClick={onDelete} className="px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                Supprimer
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onCancel} className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-white/50 rounded-lg transition-colors">
              Annuler
            </button>
            <button type="button" onClick={handleSave} disabled={showErrors && !isValid} className="px-3 py-1.5 text-xs font-medium text-white bg-[#FF696C] hover:bg-[#FF5558] rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
