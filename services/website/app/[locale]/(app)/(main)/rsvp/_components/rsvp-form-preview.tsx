'use client';

import { useState } from 'react';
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
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { getTheme } from './rsvp-themes';
import { FormConfig, Question, generateId } from './rsvp-types';
import { InlineEditableText } from './inline-editable-text';
import { QuestionSection, SortableQuestion } from './question-section';

type RsvpFormPreviewProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
  onQuestionChange?: (config: FormConfig) => void;
};

export function RsvpFormPreview({ config, onConfigChange, onQuestionChange }: RsvpFormPreviewProps) {
  const baseTheme = getTheme(config.theme);
  const theme = {
    ...baseTheme,
    ...(config.backgroundColor ? { background: config.backgroundColor } : {}),
    ...(config.textColor ? { headingColor: config.textColor, subtitleColor: config.textColor } : {}),
  };
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [pendingNewQuestion, setPendingNewQuestion] = useState<Question | null>(null);
  const headingFontClass = config.titleFont ? '' : theme.headingFont;
  const headingFontStyle = config.titleFont ? { fontFamily: `"${config.titleFont}", serif` } : undefined;

  const handleQuestionUpdate = onQuestionChange || onConfigChange;
  const isAnyEditing = editingQuestionId !== null;

  const questionSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleQuestionsReorder(event: DragEndEvent) {
    if (isAnyEditing) return;
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const defaultQuestions = config.questions.filter((q) => q.isDefault);
      const customQuestions = config.questions.filter((q) => !q.isDefault);
      const oldIndex = customQuestions.findIndex((q) => q.id === active.id);
      const newIndex = customQuestions.findIndex((q) => q.id === over.id);
      const reordered = arrayMove(customQuestions, oldIndex, newIndex);
      handleQuestionUpdate({ ...config, questions: [...defaultQuestions, ...reordered] });
    }
  }

  function handleSaveQuestion(updated: Question) {
    if (pendingNewQuestion && updated.id === pendingNewQuestion.id) {
      handleQuestionUpdate({ ...config, questions: [...config.questions, updated] });
      setPendingNewQuestion(null);
    } else {
      const updatedQuestions = config.questions.map((q) => q.id === updated.id ? updated : q);
      handleQuestionUpdate({ ...config, questions: updatedQuestions });
    }
    setEditingQuestionId(null);
  }

  function handleCancelEdit() {
    if (pendingNewQuestion && editingQuestionId === pendingNewQuestion.id) {
      setPendingNewQuestion(null);
    }
    setEditingQuestionId(null);
  }

  function handleDeleteQuestion(questionId: string) {
    if (pendingNewQuestion && questionId === pendingNewQuestion.id) {
      setPendingNewQuestion(null);
      setEditingQuestionId(null);
      return;
    }
    handleQuestionUpdate({ ...config, questions: config.questions.filter((q) => q.id !== questionId) });
    setEditingQuestionId(null);
  }

  function handleAddQuestion() {
    if (isAnyEditing) return;
    const newQuestion: Question = {
      id: generateId(),
      title: '',
      type: 'text',
      required: false,
      textFields: [{ id: generateId(), placeholder: '' }],
    };
    setPendingNewQuestion(newQuestion);
    setEditingQuestionId(newQuestion.id);
  }

  const defaultQuestions = config.questions.filter((q) => q.isDefault);
  const customQuestions = config.questions.filter((q) => !q.isDefault);
  const sharedProps = { theme, headingFontClass, headingFontStyle, onSaveEdit: handleSaveQuestion, onCancelEdit: handleCancelEdit };

  return (
    <div className="w-full h-full flex flex-col rounded-2xl overflow-hidden" style={{ backgroundColor: theme.background }}>
      {config.coverImage && (
        <div
          className="w-full bg-cover rounded-[20px]"
          style={{ backgroundImage: `url(${config.coverImage})`, height: `${config.coverImageHeight}px`, backgroundPosition: config.coverImagePosition }}
        />
      )}

      <div className="w-full flex-1 flex justify-center items-start pt-8">
        <div className="w-[480px] flex flex-col items-start gap-8 pb-8">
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

          <div className="flex flex-col gap-8 w-full">
            {defaultQuestions.map((question) => (
              <QuestionSection
                key={question.id}
                question={question}
                {...sharedProps}
                isEditing={editingQuestionId === question.id}
                onStartEdit={() => setEditingQuestionId(question.id)}
              />
            ))}
          </div>

          <DndContext sensors={questionSensors} collisionDetection={closestCenter} onDragEnd={handleQuestionsReorder}>
            <SortableContext items={customQuestions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-8 w-full">
                {customQuestions.map((question) => (
                  <SortableQuestion
                    key={question.id}
                    question={question}
                    {...sharedProps}
                    isEditing={editingQuestionId === question.id}
                    onStartEdit={() => setEditingQuestionId(question.id)}
                    onDeleteQuestion={() => handleDeleteQuestion(question.id)}
                    disableDrag={isAnyEditing}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {pendingNewQuestion && (
            <div className="w-full">
              <QuestionSection
                question={pendingNewQuestion}
                {...sharedProps}
                isEditing={editingQuestionId === pendingNewQuestion.id}
                onStartEdit={() => setEditingQuestionId(pendingNewQuestion.id)}
                onDeleteQuestion={() => handleDeleteQuestion(pendingNewQuestion.id)}
              />
            </div>
          )}

          <button
            onClick={handleAddQuestion}
            disabled={isAnyEditing}
            className={`flex items-center justify-center w-full h-11 border border-dashed rounded-2xl transition-opacity ${theme.addButtonBackground} ${theme.addButtonBorder} ${isAnyEditing ? 'opacity-40 cursor-not-allowed' : 'hover:opacity-80'}`}
          >
            <span className={`text-sm font-medium ${theme.addButtonTextColor}`}>
              + Ajouter une question
            </span>
          </button>

          <div className="w-full pt-4 text-center text-[11px] text-neutral-400 tracking-[-0.02em]">
            <p>Formulaire créé avec <span className="underline">Junéa.fr</span></p>
            <p>La nouvelle référence de l&apos;organisation.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
