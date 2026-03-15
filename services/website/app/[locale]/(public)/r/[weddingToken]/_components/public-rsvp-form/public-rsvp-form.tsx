"use client";

import { useState } from "react";
import { getTheme } from "../../../../../(app)/(main)/rsvp/_components/rsvp-themes";
import type { RsvpQuestionConfig } from "@junea/database";
import { RsvpQuestionInput } from "../rsvp-field-input/rsvp-field-input";
import { RsvpSuccessMessage } from "../rsvp-success-message/rsvp-success-message";
import { DuplicateCheckDialog } from "./duplicate-check-dialog";
import { submitPublicRsvp, validateRsvpPassword } from "@actions/public-rsvp";
import { checkRsvpDuplicate } from "@actions/check-rsvp-duplicate";

type FormConfig = {
  theme: string;
  coverImage: string | null;
  title: string;
  subtitle: string;
  questions: RsvpQuestionConfig[];
  allowPlusOne: boolean;
  allowChildren: boolean;
  titleFont: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  accentColor: string | null;
  hasPassword: boolean;
  coverImageHeight: number;
  coverImagePosition: string;
};

type MenuOption = {
  id: string;
  name: string;
};

type PublicRsvpFormProps = {
  weddingToken: string;
  config: FormConfig;
  menus: MenuOption[];
};

type FormState = Record<string, string>;

type Child = {
  id: string;
  firstName: string;
  menuId: string;
  age: string;
};

type PlusOne = {
  name: string;
  menuId: string;
};

const DEFAULT_FIELD_IDS = {
  PRENOM: "default-field-prenom",
  NOM: "default-field-nom",
  EMAIL: "default-field-email",
  ATTENDANCE: "default-attendance",
} as const;

const COORDINATES_QUESTION_ID = "default-coordinates";

export function PublicRsvpForm({ weddingToken, config, menus }: PublicRsvpFormProps) {
  const baseTheme = getTheme(config.theme);
  const [formState, setFormState] = useState<FormState>({});
  const [childGuests, setChildGuests] = useState<Child[]>([]);
  const [showChildrenSection, setShowChildrenSection] = useState(false);
  const [plusOne, setPlusOne] = useState<PlusOne | null>(null);
  const [showPlusOneSection, setShowPlusOneSection] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(!config.hasPassword);
  const [passwordError, setPasswordError] = useState(false);
  const [duplicateMatch, setDuplicateMatch] = useState<{
    matchToken: string;
    name: string;
    email: string | null;
  } | null>(null);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [pendingSubmission, setPendingSubmission] = useState<{
    responses: Array<{ questionId: string; fieldId: string; value: string }>;
    children: Array<{ firstName: string; menuId: string | null; age: string | null }>;
    plusOne?: { name: string };
  } | null>(null);

  // Apply custom overrides from config on top of theme defaults
  const theme = {
    ...baseTheme,
    ...(config.backgroundColor ? { background: config.backgroundColor } : {}),
    ...(config.textColor ? { headingColor: config.textColor, subtitleColor: config.textColor } : {}),
  };

  // Accent color for submit buttons (falls back to theme heading color)
  const accentColor = config.accentColor || theme.headingColor;

  const attendanceValue = formState[DEFAULT_FIELD_IDS.ATTENDANCE];
  const isAccepted = attendanceValue === "Oui, avec plaisir";

  // Custom title font style override
  const titleFontStyle = config.titleFont ? { fontFamily: config.titleFont } : {};

  function handleFieldChange(fieldId: string, value: string) {
    setFormState((prev) => ({ ...prev, [fieldId]: value }));
  }

  function addChild() {
    setChildGuests((prev) => [
      ...prev,
      { id: Math.random().toString(36).substring(2, 9), firstName: "", menuId: "", age: "" },
    ]);
  }

  function removeChild(id: string) {
    setChildGuests((prev) => prev.filter((c) => c.id !== id));
  }

  function updateChild(id: string, field: keyof Child, value: string) {
    setChildGuests((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  }

  function buildSubmissionData() {
    const responses: Array<{ questionId: string; fieldId: string; value: string }> = [];

    for (const question of config.questions) {
      if (question.type === 'text' && question.textFields) {
        for (const tf of question.textFields) {
          const value = formState[tf.id];
          if (value !== undefined) {
            responses.push({ questionId: question.id, fieldId: tf.id, value });
          }
        }
      } else {
        // single_choice / multiple_choice: fieldId = question.id
        const value = formState[question.id];
        if (value !== undefined) {
          responses.push({ questionId: question.id, fieldId: question.id, value });
        }
      }
    }

    const validChildren = childGuests.filter((c) => c.firstName.trim());
    const plusOneData = plusOne && plusOne.name.trim()
      ? { name: plusOne.name.trim() }
      : undefined;

    return {
      responses,
      children: validChildren.map((c) => ({
        firstName: c.firstName,
        menuId: c.menuId || null,
        age: c.age || null,
      })),
      plusOne: plusOneData,
    };
  }

  async function doSubmit(
    data: {
      responses: Array<{ questionId: string; fieldId: string; value: string }>;
      children: Array<{ firstName: string; menuId: string | null; age: string | null }>;
      plusOne?: { name: string };
    },
    opts?: { confirmedMatchToken?: string; forceNewGuest?: boolean },
  ) {
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await submitPublicRsvp({
        weddingToken,
        ...(passwordInput ? { password: passwordInput } : {}),
        responses: data.responses,
        children: data.children,
        plusOne: data.plusOne,
        ...(opts?.confirmedMatchToken ? { confirmedMatchToken: opts.confirmedMatchToken } : {}),
        ...(opts?.forceNewGuest ? { forceNewGuest: true } : {}),
      });

      if (result.success) {
        setIsSubmitted(true);
        setShowDuplicateDialog(false);
        setPendingSubmission(null);
        setDuplicateMatch(null);
      } else {
        setShowDuplicateDialog(false);
        setError(result.error || "Une erreur est survenue");
      }
    } catch {
      setShowDuplicateDialog(false);
      setError("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Check all required fields are filled
    const hasEmptyRequired = config.questions.some((question) => {
      if (!question.required) return false;
      if (question.type === 'text' && question.textFields) {
        return question.textFields.some((tf) => !formState[tf.id]?.trim());
      }
      // single_choice / multiple_choice
      const val = formState[question.id];
      if (!val?.trim()) return true;
      if (question.type === 'multiple_choice') {
        try {
          const arr = JSON.parse(val);
          return !Array.isArray(arr) || arr.length === 0;
        } catch {
          return true;
        }
      }
      return false;
    });
    if (hasEmptyRequired) {
      setError("Pouvez-vous répondre à toutes les questions s'il vous plaît ?");
      return;
    }

    setIsSubmitting(true);

    const data = buildSubmissionData();

    const firstName = formState[DEFAULT_FIELD_IDS.PRENOM]?.trim() || "";
    const lastName = formState[DEFAULT_FIELD_IDS.NOM]?.trim() || "";
    const email = formState[DEFAULT_FIELD_IDS.EMAIL]?.trim() || "";

    if (firstName && lastName) {
      try {
        const dupCheck = await checkRsvpDuplicate({
          weddingToken,
          firstName,
          lastName,
        });

        if (dupCheck.hasPotentialDuplicate && dupCheck.match) {
          setPendingSubmission(data);
          setDuplicateMatch(dupCheck.match);
          setShowDuplicateDialog(true);
          setIsSubmitting(false);
          return;
        }
      } catch {
        // Duplicate check failed — proceed with normal submission
      }
    }

    await doSubmit(data);
  }

  async function handleDuplicateConfirm() {
    if (!pendingSubmission || !duplicateMatch) return;
    await doSubmit(pendingSubmission, { confirmedMatchToken: duplicateMatch.matchToken });
  }

  async function handleDuplicateDeny() {
    if (!pendingSubmission) return;
    await doSubmit(pendingSubmission, { forceNewGuest: true });
  }

  function handleDuplicateCancel() {
    setShowDuplicateDialog(false);
    setPendingSubmission(null);
    setDuplicateMatch(null);
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setPasswordError(true);
      return;
    }
    const result = await validateRsvpPassword(weddingToken, passwordInput);
    if (result.valid) {
      setIsUnlocked(true);
      setPasswordError(false);
    } else {
      setPasswordError(true);
    }
  }

  if (!isUnlocked) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-8"
        style={{ backgroundColor: theme.background }}
      >
        <div className="w-full max-w-[360px] text-center">
          <span
            className="material-symbols-outlined text-[48px] mb-4"
            style={{ color: theme.headingColor }}
          >
            lock
          </span>
          <h2
            className={`${baseTheme.headingFont} text-2xl font-normal mb-2`}
            style={{ color: theme.headingColor, ...titleFontStyle }}
          >
            RSVP protégé
          </h2>
          <p className="text-sm text-neutral-500 mb-6">
            Entrez le mot de passe pour accéder au formulaire.
          </p>
          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                if (passwordError) setPasswordError(false);
              }}
              placeholder="Mot de passe"
              className={`w-full px-4 py-3 rounded-xl border text-sm text-center focus:outline-none focus:ring-2 focus:ring-neutral-400 ${
                passwordError ? 'border-red-400 bg-red-50' : 'border-[#E5DFD1] bg-cream-50'
              }`}
              autoFocus
            />
            {passwordError && (
              <p className="text-xs text-red-500">Mot de passe incorrect</p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-white font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: accentColor }}
            >
              Accéder
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div
        className="min-h-screen flex flex-col"
        style={{ backgroundColor: theme.background }}
      >
        {config.coverImage && (
          <div
            className="w-full bg-cover"
            style={{
              backgroundImage: `url(${config.coverImage})`,
              height: `${config.coverImageHeight}px`,
              backgroundPosition: config.coverImagePosition,
            }}
          />
        )}

        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-[480px]">
            <RsvpSuccessMessage
              theme={theme}
              isAccepted={isAccepted}
            />
          </div>
        </div>

        <JuneaFooter />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: theme.background }}
    >
      {config.coverImage && (
        <div
          className="w-full bg-cover"
          style={{
            backgroundImage: `url(${config.coverImage})`,
            height: `${config.coverImageHeight}px`,
            backgroundPosition: config.coverImagePosition,
          }}
        />
      )}

      <div className="flex-1 flex justify-center items-start pt-8 px-4">
        <form onSubmit={handleSubmit} className="w-full max-w-[480px] pb-8">
          <div className="w-full text-center mb-8">
            <h3
              className={`${baseTheme.headingFont} ${baseTheme.headingSize} font-normal leading-[130%] tracking-[-0.02em]`}
              style={{ color: theme.headingColor, ...titleFontStyle }}
            >
              {config.title}
            </h3>
            <p
              className={`${baseTheme.subtitleFont} text-xs font-normal uppercase tracking-[-0.02em] mt-1`}
              style={{ color: theme.subtitleColor }}
            >
              {config.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {config.questions.map((question) => (
              <div key={question.id}>
                <QuestionSection
                  question={question}
                  theme={theme}
                  formState={formState}
                  onFieldChange={handleFieldChange}
                />

                {/* Show +1 and children buttons after the coordinates question */}
                {question.id === COORDINATES_QUESTION_ID && (
                  <div className="mt-6 flex flex-col gap-3">
                    {config.allowPlusOne && (
                      <div>
                        {!showPlusOneSection ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowPlusOneSection(true);
                              if (!plusOne) {
                                setPlusOne({ name: "", menuId: "" });
                              }
                            }}
                            className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-dashed rounded-xl text-sm font-medium transition-colors ${theme.inputBackground} ${theme.inputBorder}`}
                            style={{ color: theme.headingColor }}
                          >
                            <span className="material-symbols-outlined text-[18px]">person_add</span>
                            Ajouter un conjoint / +1
                          </button>
                        ) : (
                          <PlusOneSection
                            theme={theme}
                            plusOne={plusOne!}
                            menus={menus}
                            onUpdate={(field, value) => setPlusOne((prev) => prev ? { ...prev, [field]: value } : null)}
                            onRemove={() => {
                              setPlusOne(null);
                              setShowPlusOneSection(false);
                            }}
                          />
                        )}
                      </div>
                    )}

                    {config.allowChildren && (
                      <div>
                        {!showChildrenSection ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowChildrenSection(true);
                              if (childGuests.length === 0) {
                                addChild();
                              }
                            }}
                            className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-dashed rounded-xl text-sm font-medium transition-colors ${theme.inputBackground} ${theme.inputBorder}`}
                            style={{ color: theme.headingColor }}
                          >
                            <span className="material-symbols-outlined text-[18px]">child_care</span>
                            Ajouter des enfants
                          </button>
                        ) : (
                          <ChildrenSection
                            theme={theme}
                            childGuests={childGuests}
                            menus={menus}
                            onAddChild={addChild}
                            onRemoveChild={removeChild}
                            onUpdateChild={updateChild}
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {error && (
            <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 w-full py-3 rounded-xl text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: accentColor }}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Envoi en cours...
              </span>
            ) : (
              "Confirmer ma réponse"
            )}
          </button>
        </form>
      </div>

      <JuneaFooter />

      {showDuplicateDialog && duplicateMatch && (
        <DuplicateCheckDialog
          matchName={duplicateMatch.name}
          matchEmail={duplicateMatch.email}
          headingColor={theme.headingColor}
          onConfirm={handleDuplicateConfirm}
          onDeny={handleDuplicateDeny}
          onCancel={handleDuplicateCancel}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}

function JuneaFooter() {
  return (
    <p className="py-4 text-center text-[11px] text-neutral-400 tracking-[-0.02em]">
      Formulaire créé avec{' '}
      <a
        href="https://junéa.fr"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-neutral-500 transition-colors"
      >
        Junéa.fr
      </a>
    </p>
  );
}

type PlusOneSectionProps = {
  theme: ReturnType<typeof getTheme>;
  plusOne: PlusOne;
  menus: MenuOption[];
  onUpdate: (field: keyof PlusOne, value: string) => void;
  onRemove: () => void;
};

function PlusOneSection({
  theme,
  plusOne,
  menus,
  onUpdate,
  onRemove,
}: PlusOneSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4
          className={`${theme.headingFont} text-base font-normal leading-[100%] tracking-[-0.02em]`}
          style={{ color: theme.headingColor }}
        >
          Conjoint / +1
        </h4>
      </div>

      <div
        className={`flex items-center gap-2 p-3 rounded-xl border ${theme.inputBackground} ${theme.inputBorder}`}
      >
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            placeholder="Nom du conjoint / +1"
            value={plusOne.name}
            onChange={(e) => onUpdate("name", e.target.value)}
            className={`flex-1 px-2.5 py-2 border rounded-lg text-sm text-neutral-700 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400 ${theme.inputBackground} ${theme.inputBorder}`}
          />
          <select
            value={plusOne.menuId}
            onChange={(e) => onUpdate("menuId", e.target.value)}
            className={`w-32 px-2.5 py-2 border rounded-lg text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-400 ${theme.inputBackground} ${theme.inputBorder}`}
          >
            <option value="">Menu</option>
            {menus.map((menu) => (
              <option key={menu.id} value={menu.id}>
                {menu.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="p-1 hover:bg-neutral-100 rounded transition-colors"
          title="Supprimer le conjoint / +1"
        >
          <span className="material-symbols-outlined text-[18px] text-neutral-500">close</span>
        </button>
      </div>
    </div>
  );
}

type ChildrenSectionProps = {
  theme: ReturnType<typeof getTheme>;
  childGuests: Child[];
  menus: MenuOption[];
  onAddChild: () => void;
  onRemoveChild: (id: string) => void;
  onUpdateChild: (id: string, field: keyof Child, value: string) => void;
};

function ChildrenSection({
  theme,
  childGuests,
  menus,
  onAddChild,
  onRemoveChild,
  onUpdateChild,
}: ChildrenSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4
          className={`${theme.headingFont} text-base font-normal leading-[100%] tracking-[-0.02em]`}
          style={{ color: theme.headingColor }}
        >
          Enfants
        </h4>
      </div>

      <div className="space-y-3">
        {childGuests.map((child, index) => (
          <div
            key={child.id}
            className={`flex items-center gap-2 p-3 rounded-xl border ${theme.inputBackground} ${theme.inputBorder}`}
          >
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                placeholder={`Prénom de l'enfant ${index + 1}`}
                value={child.firstName}
                onChange={(e) => onUpdateChild(child.id, "firstName", e.target.value)}
                className={`flex-1 px-2.5 py-2 border rounded-lg text-sm text-neutral-700 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400 ${theme.inputBackground} ${theme.inputBorder}`}
              />
              <input
                type="number"
                placeholder="Âge"
                min="0"
                max="17"
                value={child.age}
                onChange={(e) => onUpdateChild(child.id, "age", e.target.value)}
                className={`w-16 px-2.5 py-2 border rounded-lg text-sm text-neutral-700 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400 ${theme.inputBackground} ${theme.inputBorder}`}
              />
              <select
                value={child.menuId}
                onChange={(e) => onUpdateChild(child.id, "menuId", e.target.value)}
                className={`w-32 px-2.5 py-2 border rounded-lg text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-400 ${theme.inputBackground} ${theme.inputBorder}`}
              >
                <option value="">Menu</option>
                {menus.map((menu) => (
                  <option key={menu.id} value={menu.id}>
                    {menu.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => onRemoveChild(child.id)}
              className="p-1 hover:bg-neutral-100 rounded transition-colors"
              title="Supprimer cet enfant"
            >
              <span className="material-symbols-outlined text-[18px] text-neutral-500">close</span>
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddChild}
        className="flex items-center gap-1 text-sm font-medium transition-opacity hover:opacity-80"
        style={{ color: theme.headingColor }}
      >
        <span className="material-symbols-outlined text-[16px]">add</span>
        Ajouter un autre enfant
      </button>
    </div>
  );
}

type QuestionSectionProps = {
  question: RsvpQuestionConfig;
  theme: ReturnType<typeof getTheme>;
  formState: FormState;
  onFieldChange: (fieldId: string, value: string) => void;
};

function QuestionSection({
  question,
  theme,
  formState,
  onFieldChange,
}: QuestionSectionProps) {
  return (
    <div className="w-full">
      <h4
        className={`${theme.headingFont} ${theme.sectionHeadingSize} font-normal leading-[100%] tracking-[-0.02em] mb-3`}
        style={{ color: theme.headingColor }}
      >
        {question.title}
      </h4>

      <RsvpQuestionInput
        question={question}
        formState={formState}
        onFieldChange={onFieldChange}
        theme={theme}
      />
    </div>
  );
}
