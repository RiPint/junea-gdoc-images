"use client";

import type { RsvpQuestionConfig } from "@junea/database";
import type { RsvpTheme } from "../../../../../(app)/(main)/rsvp/_components/rsvp-themes";

type RsvpQuestionInputProps = {
  question: RsvpQuestionConfig;
  formState: Record<string, string>;
  onFieldChange: (fieldId: string, value: string) => void;
  theme: RsvpTheme;
};

export function RsvpQuestionInput({
  question,
  formState,
  onFieldChange,
  theme,
}: RsvpQuestionInputProps) {
  if (question.type === "text") {
    return (
      <div className="flex flex-col gap-1.5">
        {(question.textFields || []).map((tf) => (
          <div key={tf.id} className="relative">
            <input
              type="text"
              id={tf.id}
              value={formState[tf.id] || ""}
              onChange={(e) => onFieldChange(tf.id, e.target.value)}
              placeholder={tf.placeholder}
              aria-label={tf.placeholder}
              required={question.required}
              className={`w-full px-2.5 py-2 border rounded-xl text-sm text-neutral-700 placeholder:text-neutral-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-neutral-400 ${theme.inputBackground} ${theme.inputBorder}`}
            />
          </div>
        ))}
      </div>
    );
  }

  if (question.type === "single_choice") {
    const fieldId = question.id;
    const value = formState[fieldId] || "";

    return (
      <div className="relative">
        <div className="flex flex-col gap-2">
          {(question.options || []).map((option, index) => {
            const inputId = `${fieldId}-option-${index}`;
            const isSelected = value === option;

            return (
              <label
                key={index}
                htmlFor={inputId}
                className={`flex items-center gap-2 px-2.5 py-2 border rounded-xl cursor-pointer transition-colors ${theme.inputBackground} ${theme.inputBorder} ${isSelected ? "ring-2 ring-neutral-400" : ""}`}
              >
                <input
                  type="radio"
                  id={inputId}
                  name={fieldId}
                  value={option}
                  checked={isSelected}
                  onChange={(e) => onFieldChange(fieldId, e.target.value)}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${isSelected ? "border-neutral-600 bg-neutral-600" : "border-neutral-300"}`}
                >
                  {isSelected && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>
                <span className="text-sm text-neutral-600">{option}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  // multiple_choice
  const fieldId = question.id;
  const rawValue = formState[fieldId] || "[]";
  let selected: string[] = [];
  try {
    selected = JSON.parse(rawValue);
  } catch {
    selected = [];
  }

  function toggleOption(option: string) {
    const next = selected.includes(option)
      ? selected.filter((s) => s !== option)
      : [...selected, option];
    onFieldChange(fieldId, JSON.stringify(next));
  }

  return (
    <div className="relative">
      <div className="flex flex-col gap-2">
        {(question.options || []).map((option, index) => {
          const inputId = `${fieldId}-option-${index}`;
          const isSelected = selected.includes(option);

          return (
            <label
              key={index}
              htmlFor={inputId}
              className={`flex items-center gap-2 px-2.5 py-2 border rounded-xl cursor-pointer transition-colors ${theme.inputBackground} ${theme.inputBorder} ${isSelected ? "ring-2 ring-neutral-400" : ""}`}
            >
              <input
                type="checkbox"
                id={inputId}
                checked={isSelected}
                onChange={() => toggleOption(option)}
                className="sr-only"
              />
              <div
                className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center ${isSelected ? "border-neutral-600 bg-neutral-600" : "border-neutral-300"}`}
              >
                {isSelected && (
                  <span className="material-symbols-outlined text-white text-[12px]">check</span>
                )}
              </div>
              <span className="text-sm text-neutral-600">{option}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
