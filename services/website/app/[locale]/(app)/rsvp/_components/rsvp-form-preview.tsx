'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getTheme, RsvpTheme } from './rsvp-themes';
import { FormConfig, FormField, Question, generateId, FieldType } from './rsvp-types';
import { AddQuestionModal } from './add-question-modal';

type RsvpFormPreviewProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
  onQuestionChange?: (config: FormConfig) => void; // Immediate save for question add/edit/delete
};

function DragHandleIcon({ color }: { color: string }) {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
      <path d="M1.08574 10.275C0.779332 10.275 0.521799 10.1706 0.313143 9.96186C0.104381 9.7532 0 9.49567 0 9.18926C0 8.88285 0.104381 8.62553 0.313143 8.41729C0.521799 8.20895 0.779332 8.10478 1.08574 8.10478C1.39215 8.10478 1.64947 8.20895 1.85771 8.41729C2.06605 8.62553 2.17022 8.88285 2.17022 9.18926C2.17022 9.49567 2.06605 9.7532 1.85771 9.96186C1.64947 10.1706 1.39215 10.275 1.08574 10.275ZM5.13892 10.275C4.83325 10.275 4.57608 10.1706 4.36743 9.96186C4.15867 9.7532 4.05428 9.49567 4.05428 9.18926C4.05428 8.88285 4.15819 8.62553 4.36601 8.41729C4.57372 8.20895 4.83041 8.10478 5.13608 8.10478C5.44175 8.10478 5.69892 8.20895 5.90757 8.41729C6.11633 8.62553 6.22072 8.88285 6.22072 9.18926C6.22072 9.49567 6.11681 9.7532 5.90899 9.96186C5.70128 10.1706 5.44459 10.275 5.13892 10.275ZM9.18926 10.275C8.88285 10.275 8.62553 10.1706 8.41729 9.96186C8.20895 9.7532 8.10478 9.49567 8.10478 9.18926C8.10478 8.88285 8.20895 8.62553 8.41729 8.41729C8.62553 8.20895 8.88285 8.10478 9.18926 8.10478C9.49567 8.10478 9.7532 8.20895 9.96186 8.41729C10.1706 8.62553 10.275 8.88285 10.275 9.18926C10.275 9.49567 10.1706 9.7532 9.96186 9.96186C9.7532 10.1706 9.49567 10.275 9.18926 10.275ZM1.08574 6.22072C0.779332 6.22072 0.521799 6.11681 0.313143 5.90899C0.104381 5.70128 0 5.44459 0 5.13892C0 4.83325 0.104381 4.57608 0.313143 4.36743C0.521799 4.15867 0.779332 4.05428 1.08574 4.05428C1.39215 4.05428 1.64947 4.15819 1.85771 4.36601C2.06605 4.57372 2.17022 4.83041 2.17022 5.13608C2.17022 5.44175 2.06605 5.69892 1.85771 5.90757C1.64947 6.11633 1.39215 6.22072 1.08574 6.22072ZM5.13892 6.22072C4.83325 6.22072 4.57608 6.11681 4.36743 5.90899C4.15867 5.70128 4.05428 5.44459 4.05428 5.13892C4.05428 4.83325 4.15819 4.57608 4.36601 4.36743C4.57372 4.15867 4.83041 4.05428 5.13608 4.05428C5.44175 4.05428 5.69892 4.15819 5.90757 4.36601C6.11633 4.57372 6.22072 4.83041 6.22072 5.13608C6.22072 5.44175 6.11681 5.69892 5.90899 5.90757C5.70128 6.11633 5.44459 6.22072 5.13892 6.22072ZM9.18926 6.22072C8.88285 6.22072 8.62553 6.11681 8.41729 5.90899C8.20895 5.70128 8.10478 5.44459 8.10478 5.13892C8.10478 4.83325 8.20895 4.57608 8.41729 4.36743C8.62553 4.15867 8.88285 4.05428 9.18926 4.05428C9.49567 4.05428 9.7532 4.15819 9.96186 4.36601C10.1706 4.57372 10.275 4.83041 10.275 5.13608C10.275 5.44175 10.1706 5.69892 9.96186 5.90757C9.7532 6.11633 9.49567 6.22072 9.18926 6.22072ZM1.08574 2.17022C0.779332 2.17022 0.521799 2.06605 0.313143 1.85771C0.104381 1.64947 0 1.39215 0 1.08574C0 0.779332 0.104381 0.5218 0.313143 0.313143C0.521799 0.104381 0.779332 0 1.08574 0C1.39215 0 1.64947 0.104381 1.85771 0.313143C2.06605 0.5218 2.17022 0.779332 2.17022 1.08574C2.17022 1.39215 2.06605 1.64947 1.85771 1.85771C1.64947 2.06605 1.39215 2.17022 1.08574 2.17022ZM5.13892 2.17022C4.83325 2.17022 4.57608 2.06605 4.36743 1.85771C4.15867 1.64947 4.05428 1.39215 4.05428 1.08574C4.05428 0.779332 4.15819 0.5218 4.36601 0.313143C4.57372 0.104381 4.83041 0 5.13608 0C5.44175 0 5.69892 0.104381 5.90757 0.313143C6.11633 0.5218 6.22072 0.779332 6.22072 1.08574C6.22072 1.39215 6.11681 1.64947 5.90899 1.85771C5.70128 2.06605 5.44459 2.17022 5.13892 2.17022ZM9.18926 2.17022C8.88285 2.17022 8.62553 2.06605 8.41729 1.85771C8.20895 1.64947 8.10478 1.39215 8.10478 1.08574C8.10478 0.779332 8.20895 0.5218 8.41729 0.313143C8.62553 0.104381 8.88285 0 9.18926 0C9.49567 0 9.7532 0.104381 9.96186 0.313143C10.1706 0.5218 10.275 0.779332 10.275 1.08574C10.275 1.39215 10.1706 1.64947 9.96186 1.85771C9.7532 2.06605 9.49567 2.17022 9.18926 2.17022Z" fill={color}/>
    </svg>
  );
}

type FieldRowProps = {
  field: FormField;
  theme: RsvpTheme;
};

function SingleChoiceField({ field, theme }: { field: FormField; theme: RsvpTheme }) {
  const options = field.options || [];

  return (
    <div className="relative">
      <div className="flex flex-col gap-2">
        {options.map((option, index) => (
          <label key={index} className={`flex items-center gap-2 px-2.5 py-2 border rounded-xl cursor-pointer ${theme.inputBackground} ${theme.inputBorder}`}>
            <div className="w-4 h-4 rounded-full border-2 border-neutral-300 flex-shrink-0" />
            <span className="text-sm text-neutral-600">{option}</span>
          </label>
        ))}
      </div>
      {field.required && (
        <div className={`absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full flex items-center justify-center ${theme.requiredBadgeBackground}`}>
          <span className={`text-[10px] font-medium ${theme.requiredBadgeTextColor}`}>*</span>
        </div>
      )}
    </div>
  );
}

function TextFieldPreview({ field, theme }: { field: FormField; theme: RsvpTheme }) {
  return (
    <div className="relative">
      <div className={`flex items-center px-2.5 py-2 border rounded-xl ${theme.inputBackground} ${theme.inputBorder}`}>
        <span className="text-sm text-neutral-400 font-medium">{field.placeholder}</span>
      </div>
      {field.required && (
        <div className={`absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full flex items-center justify-center ${theme.requiredBadgeBackground}`}>
          <span className={`text-[10px] font-medium ${theme.requiredBadgeTextColor}`}>*</span>
        </div>
      )}
    </div>
  );
}

function SortableField({ field, theme }: FieldRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isSingleChoice = field.type === 'single_choice';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-[20px_1fr] gap-2 items-start"
    >
      <div
        {...attributes}
        {...listeners}
        className={`flex items-center justify-center h-[38px] cursor-grab active:cursor-grabbing hover:bg-white/30 rounded transition-colors ${isSingleChoice ? 'self-start mt-1' : ''}`}
        title="Glisser pour réordonner"
      >
        <DragHandleIcon color={theme.dragHandleColor} />
      </div>
      <div>
        {isSingleChoice ? (
          <SingleChoiceField field={field} theme={theme} />
        ) : (
          <TextFieldPreview field={field} theme={theme} />
        )}
      </div>
    </div>
  );
}

type QuestionSectionProps = {
  question: Question;
  theme: RsvpTheme;
  headingFontClass: string;
  headingFontStyle?: React.CSSProperties;
  onFieldsReorder: (questionId: string, fields: FormField[]) => void;
  onEditQuestion?: (question: Question) => void;
  onDeleteQuestion?: (questionId: string) => void;
  dragHandleProps?: {
    attributes: ReturnType<typeof useSortable>['attributes'];
    listeners: ReturnType<typeof useSortable>['listeners'];
  };
};

function QuestionSection({
  question,
  theme,
  headingFontClass,
  headingFontStyle,
  onFieldsReorder,
  onEditQuestion,
  onDeleteQuestion,
  dragHandleProps,
}: QuestionSectionProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const isDefault = question.isDefault === true;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = question.fields.findIndex((f) => f.id === active.id);
      const newIndex = question.fields.findIndex((f) => f.id === over.id);
      const newFields = arrayMove(question.fields, oldIndex, newIndex);
      onFieldsReorder(question.id, newFields);
    }
  }

  return (
    <div className="w-full group">
      {/* Question title row */}
      <div className="grid grid-cols-[20px_1fr] gap-2 items-center mb-3">
        {dragHandleProps ? (
          <div
            {...dragHandleProps.attributes}
            {...dragHandleProps.listeners}
            className="flex items-center justify-center cursor-grab active:cursor-grabbing hover:bg-white/30 rounded transition-colors h-6"
            title="Glisser pour réordonner"
          >
            <DragHandleIcon color={theme.dragHandleColor} />
          </div>
        ) : (
          <div />
        )}
        <div className="flex items-center gap-2">
          <h4
            className={`${headingFontClass} ${theme.sectionHeadingSize} font-normal leading-[100%] tracking-[-0.02em]`}
            style={{ color: theme.headingColor, ...headingFontStyle }}
          >
            {question.title}
          </h4>
          <div className="flex items-center gap-1">
            {onEditQuestion && (
              <button
                onClick={() => onEditQuestion(question)}
                className="p-1 hover:bg-white/50 rounded transition-colors"
                title="Modifier cette question"
              >
                <span className="material-symbols-outlined text-[16px] text-neutral-500">edit</span>
              </button>
            )}
            {isDefault ? (
              <span className="material-symbols-outlined text-[14px] text-neutral-400">lock</span>
            ) : onDeleteQuestion ? (
              <button
                onClick={() => onDeleteQuestion(question.id)}
                className="p-1 hover:bg-white/50 rounded transition-colors"
                title="Supprimer cette question"
              >
                <span className="material-symbols-outlined text-[16px] text-neutral-500">delete</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Fields - indented under the title */}
      <div className="pl-7">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={question.fields.map((f) => f.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col gap-1.5">
              {question.fields.map((field) => (
                <SortableField key={field.id} field={field} theme={theme} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}

type SortableQuestionProps = Omit<QuestionSectionProps, 'dragHandleProps'>;

function SortableQuestion(props: SortableQuestionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <QuestionSection
        {...props}
        dragHandleProps={{ attributes, listeners }}
      />
    </div>
  );
}

type InlineEditableTextProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  label?: string;
};

function InlineEditableText({ value, onChange, className, style, placeholder, label }: InlineEditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!wrapperRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const dropdownWidth = 300;
    let left = rect.left + (rect.width / 2) - (dropdownWidth / 2);
    left = Math.max(8, Math.min(left, window.innerWidth - dropdownWidth - 8));

    setPosition({ top: rect.bottom + 8, left });
    setDraft(value);
    setIsEditing(true);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = useCallback(() => {
    if (draft.trim() && draft !== value) {
      onChange(draft.trim());
    }
    setIsEditing(false);
  }, [draft, value, onChange]);

  const handleCancel = useCallback(() => {
    setDraft(value);
    setIsEditing(false);
  }, [value]);

  useEffect(() => {
    if (!isEditing) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
        wrapperRef.current && !wrapperRef.current.contains(e.target as Node)
      ) {
        handleCancel();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isEditing, handleCancel]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  }

  return (
    <>
      <div
        ref={wrapperRef}
        onClick={handleClick}
        className={`relative cursor-pointer group ${className}`}
        style={style}
      >
        <div className="absolute inset-0 -m-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border-2 border-dashed border-[#FF696C]/50" />
        <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          <div className="w-5 h-5 bg-[#FF696C] rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-[10px]">edit</span>
          </div>
        </div>
        {value || <span className="opacity-40">{placeholder}</span>}
      </div>

      {isEditing && position && typeof document !== 'undefined' && createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[10000] bg-white rounded-xl shadow-lg border border-[#E5DFD1] overflow-hidden"
          style={{ top: position.top, left: position.left, width: 300 }}
        >
          <div className="px-3 py-2 bg-cream-50 border-b border-[#E5DFD1] flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-700">{label || placeholder}</span>
            <button type="button" onClick={handleCancel} className="text-neutral-400 hover:text-neutral-600">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
          <div className="p-3">
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full px-3 py-2 text-sm border border-[#E5DFD1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF696C]/30 focus:border-[#FF696C]"
            />
          </div>
          <div className="px-3 pb-3 flex items-center justify-between">
            <span className="text-[10px] text-neutral-400">Enter pour enregistrer</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-cream-100 rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-3 py-1.5 text-xs font-medium text-white bg-[#FF696C] hover:bg-[#FF5558] rounded-lg transition-colors"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

export function RsvpFormPreview({ config, onConfigChange, onQuestionChange }: RsvpFormPreviewProps) {
  const theme = getTheme(config.theme);
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const headingFontClass = config.titleFont ? '' : theme.headingFont;
  const headingFontStyle = config.titleFont ? { fontFamily: `"${config.titleFont}", serif` } : undefined;

  // Use onQuestionChange for question operations (immediate save), fallback to onConfigChange
  const handleQuestionUpdate = onQuestionChange || onConfigChange;

  const questionSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleQuestionsReorder(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const defaultQuestions = config.questions.filter((q) => q.isDefault);
      const customQuestions = config.questions.filter((q) => !q.isDefault);
      const oldIndex = customQuestions.findIndex((q) => q.id === active.id);
      const newIndex = customQuestions.findIndex((q) => q.id === over.id);
      const reordered = arrayMove(customQuestions, oldIndex, newIndex);
      onConfigChange({ ...config, questions: [...defaultQuestions, ...reordered] });
    }
  }

  function handleFieldsReorder(questionId: string, newFields: FormField[]) {
    const updatedQuestions = config.questions.map((q) =>
      q.id === questionId ? { ...q, fields: newFields } : q
    );
    onConfigChange({ ...config, questions: updatedQuestions });
  }

  function handleAddQuestion(title: string, fields: Array<{ type: FieldType; placeholder: string; required: boolean; options?: string[] }>) {
    const newQuestion: Question = {
      id: generateId(),
      title,
      fields: fields.map((f) => ({
        id: generateId(),
        type: f.type,
        placeholder: f.placeholder,
        required: f.required,
        options: f.options,
      })),
    };
    // Use handleQuestionUpdate for immediate save
    handleQuestionUpdate({ ...config, questions: [...config.questions, newQuestion] });
    setShowAddQuestionModal(false);
  }

  function handleEditQuestion(title: string, fields: Array<{ type: FieldType; placeholder: string; required: boolean; options?: string[] }>) {
    if (!editingQuestion) return;

    const updatedQuestions = config.questions.map((q) => {
      if (q.id === editingQuestion.id) {
        return {
          ...q,
          title,
          fields: fields.map((f, index) => ({
            id: editingQuestion.fields[index]?.id || generateId(),
            type: f.type,
            placeholder: f.placeholder,
            required: f.required,
            options: f.options,
          })),
        };
      }
      return q;
    });

    // Use handleQuestionUpdate for immediate save
    handleQuestionUpdate({ ...config, questions: updatedQuestions });
    setEditingQuestion(null);
  }

  function handleDeleteQuestion(questionId: string) {
    const updatedQuestions = config.questions.filter((q) => q.id !== questionId);
    // Use handleQuestionUpdate for immediate save
    handleQuestionUpdate({ ...config, questions: updatedQuestions });
  }

  return (
    <>
      <div
        className="w-full h-full flex flex-col rounded-2xl overflow-hidden"
        style={{ backgroundColor: theme.background }}
      >
        {config.coverImage && (
          <div
            className="w-full bg-cover rounded-[20px]"
            style={{
              backgroundImage: `url(${config.coverImage})`,
              height: `${config.coverImageHeight}px`,
              backgroundPosition: config.coverImagePosition,
            }}
          />
        )}

        <div className="w-full flex-1 flex justify-center items-start pt-8">
          <div className="w-[480px] flex flex-col items-start gap-8 pb-8">
            {/* Title centered - click to edit */}
            <div className="w-full text-center">
              <InlineEditableText
                value={config.title}
                onChange={(title) => onConfigChange({ ...config, title })}
                className={`${headingFontClass} ${theme.headingSize} font-normal leading-[130%] tracking-[-0.02em]`}
                style={{ color: theme.headingColor, ...headingFontStyle }}
                placeholder="Titre du formulaire"
                label="Titre"
              />
              <InlineEditableText
                value={config.subtitle}
                onChange={(subtitle) => onConfigChange({ ...config, subtitle })}
                className={`${theme.subtitleFont} text-xs font-normal uppercase tracking-[-0.02em] mt-1`}
                style={{ color: theme.subtitleColor }}
                placeholder="Sous-titre"
                label="Sous-titre"
              />
            </div>

            {/* Default questions - fixed position, not draggable */}
            <div className="flex flex-col gap-8 w-full">
              {config.questions.filter((q) => q.isDefault).map((question) => (
                <QuestionSection
                  key={question.id}
                  question={question}
                  theme={theme}
                  headingFontClass={headingFontClass}
                  headingFontStyle={headingFontStyle}
                  onFieldsReorder={handleFieldsReorder}
                  onEditQuestion={setEditingQuestion}
                />
              ))}
            </div>

            {/* Custom questions - sortable */}
            <DndContext
              sensors={questionSensors}
              collisionDetection={closestCenter}
              onDragEnd={handleQuestionsReorder}
            >
              <SortableContext
                items={config.questions.filter((q) => !q.isDefault).map((q) => q.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex flex-col gap-8 w-full">
                  {config.questions.filter((q) => !q.isDefault).map((question) => (
                    <SortableQuestion
                      key={question.id}
                      question={question}
                      theme={theme}
                      headingFontClass={headingFontClass}
                      headingFontStyle={headingFontStyle}
                      onFieldsReorder={handleFieldsReorder}
                      onEditQuestion={setEditingQuestion}
                      onDeleteQuestion={handleDeleteQuestion}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* Add button centered */}
            <button
              onClick={() => setShowAddQuestionModal(true)}
              className={`flex items-center justify-center w-full h-11 border border-dashed rounded-2xl hover:opacity-80 transition-opacity ${theme.addButtonBackground} ${theme.addButtonBorder}`}
            >
              <span className={`text-sm font-medium ${theme.addButtonTextColor}`}>
                + Ajouter une question
              </span>
            </button>
          </div>
        </div>
      </div>

      {showAddQuestionModal && (
        <AddQuestionModal
          onClose={() => setShowAddQuestionModal(false)}
          onAdd={handleAddQuestion}
        />
      )}

      {editingQuestion && (
        <AddQuestionModal
          onClose={() => setEditingQuestion(null)}
          onAdd={handleEditQuestion}
          editQuestion={editingQuestion}
        />
      )}
    </>
  );
}
