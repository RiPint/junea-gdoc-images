"use client";

import type { RsvpTheme } from "../../../../../(app)/rsvp/_components/rsvp-themes";

type FieldType = "text" | "number" | "yes_no" | "date" | "single_choice";

type RsvpFieldInputProps = {
  id: string;
  type: FieldType;
  placeholder: string;
  required: boolean;
  options?: string[];
  value: string;
  onChange: (value: string) => void;
  theme: RsvpTheme;
};

export function RsvpFieldInput({
  id,
  type,
  placeholder,
  required,
  options = [],
  value,
  onChange,
  theme,
}: RsvpFieldInputProps) {
  if (type === "single_choice") {
    return (
      <div className="relative">
        <div className="flex flex-col gap-2">
          {options.map((option, index) => {
            const inputId = `${id}-option-${index}`;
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
                  name={id}
                  value={option}
                  checked={isSelected}
                  onChange={(e) => onChange(e.target.value)}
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
        {required && (
          <div
            className={`absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full flex items-center justify-center ${theme.requiredBadgeBackground}`}
          >
            <span className={`text-[10px] font-medium ${theme.requiredBadgeTextColor}`}>
              *
            </span>
          </div>
        )}
      </div>
    );
  }

  const inputType = type === "number" ? "number" : type === "date" ? "date" : "text";

  return (
    <div className="relative">
      <input
        type={inputType}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className={`w-full px-2.5 py-2 border rounded-xl text-sm text-neutral-700 placeholder:text-neutral-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-neutral-400 ${theme.inputBackground} ${theme.inputBorder}`}
      />
      {required && (
        <div
          className={`absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full flex items-center justify-center ${theme.requiredBadgeBackground}`}
        >
          <span className={`text-[10px] font-medium ${theme.requiredBadgeTextColor}`}>
            *
          </span>
        </div>
      )}
    </div>
  );
}
