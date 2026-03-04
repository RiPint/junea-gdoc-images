import type { QuestionType, RsvpTextField } from "@junea/database";

export type Question = {
  id: string;
  title: string;
  type: QuestionType;
  required: boolean;
  options?: string[];
  textFields?: RsvpTextField[];
  isDefault?: boolean;
};

export type FormConfig = {
  theme: string;
  coverImage: string | null;
  title: string;
  subtitle: string;
  questions: Question[];
  allowPlusOne: boolean;
  allowChildren: boolean;
  individualResponse: boolean;
  password: string | null;
  titleFont: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  accentColor: string | null;
  coverImageHeight: number;
  coverImagePosition: string;
  childrenAgeThreshold: number;
};

export const DEFAULT_QUESTION_IDS = {
  COORDINATES: 'default-coordinates',
  ATTENDANCE: 'default-attendance',
} as const;

export const DEFAULT_FIELD_IDS = {
  PRENOM: 'default-field-prenom',
  NOM: 'default-field-nom',
  EMAIL: 'default-field-email',
  TELEPHONE: 'default-field-telephone',
  ADDRESS: 'default-field-address',
  ATTENDANCE: 'default-attendance',
} as const;

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function createDefaultQuestions(): Question[] {
  return [
    {
      id: DEFAULT_QUESTION_IDS.COORDINATES,
      title: 'Vos coordonnées',
      type: 'text',
      required: true,
      isDefault: true,
      textFields: [
        { id: DEFAULT_FIELD_IDS.PRENOM, placeholder: 'Prénom' },
        { id: DEFAULT_FIELD_IDS.NOM, placeholder: 'Nom' },
        { id: DEFAULT_FIELD_IDS.EMAIL, placeholder: 'Email' },
        { id: DEFAULT_FIELD_IDS.TELEPHONE, placeholder: 'Téléphone' },
        { id: DEFAULT_FIELD_IDS.ADDRESS, placeholder: 'Adresse postale' },
      ],
    },
    {
      id: DEFAULT_QUESTION_IDS.ATTENDANCE,
      title: 'Venez-vous ?',
      type: 'single_choice',
      required: true,
      isDefault: true,
      options: ['Oui, avec plaisir', 'Non, malheureusement'],
    },
  ];
}

type LegacyField = {
  id: string;
  type: string;
  placeholder: string;
  required: boolean;
  options?: string[];
};

type LegacyQuestion = {
  id: string;
  title: string;
  fields: LegacyField[];
  isDefault?: boolean;
};

function isNewFormat(q: Record<string, unknown>): q is Question {
  return typeof q.type === 'string' && ['multiple_choice', 'single_choice', 'text'].includes(q.type as string);
}

function convertLegacyQuestion(legacy: LegacyQuestion): Question[] {
  const fields = legacy.fields;

  // If all fields are compatible text types (text/number/date), produce one text question
  const allText = fields.every((f) => f.type === 'text' || f.type === 'number' || f.type === 'date');
  if (allText) {
    return [{
      id: legacy.id,
      title: legacy.title,
      type: 'text',
      required: fields.some((f) => f.required),
      isDefault: legacy.isDefault,
      textFields: fields.map((f) => ({ id: f.id, placeholder: f.placeholder })),
    }];
  }

  // If single field, convert directly
  if (fields.length === 1) {
    const f = fields[0];
    if (f.type === 'yes_no') {
      return [{
        id: legacy.id,
        title: legacy.title,
        type: 'single_choice',
        required: f.required,
        isDefault: legacy.isDefault,
        options: ['Oui', 'Non'],
      }];
    }
    if (f.type === 'single_choice') {
      return [{
        id: legacy.id,
        title: legacy.title,
        type: 'single_choice',
        required: f.required,
        isDefault: legacy.isDefault,
        options: f.options || [],
      }];
    }
    // text/number/date
    return [{
      id: legacy.id,
      title: legacy.title,
      type: 'text',
      required: f.required,
      isDefault: legacy.isDefault,
      textFields: [{ id: f.id, placeholder: f.placeholder }],
    }];
  }

  // Mixed-type section: split into separate questions per field
  return fields.map((f) => {
    if (f.type === 'yes_no') {
      return {
        id: f.id,
        title: `${legacy.title} - ${f.placeholder}`,
        type: 'single_choice' as QuestionType,
        required: f.required,
        options: ['Oui', 'Non'],
      };
    }
    if (f.type === 'single_choice') {
      return {
        id: f.id,
        title: `${legacy.title} - ${f.placeholder}`,
        type: 'single_choice' as QuestionType,
        required: f.required,
        options: f.options || [],
      };
    }
    // text/number/date
    return {
      id: f.id,
      title: `${legacy.title} - ${f.placeholder}`,
      type: 'text' as QuestionType,
      required: f.required,
      textFields: [{ id: f.id, placeholder: f.placeholder }],
    };
  });
}

/**
 * Migrates saved questions from legacy format to new format.
 * Also merges any missing default fields.
 * Returns { questions, migrated } where migrated=true if format changed.
 */
export function migrateQuestions(savedQuestions: unknown[]): { questions: Question[]; migrated: boolean } {
  let migrated = false;
  const result: Question[] = [];

  for (const raw of savedQuestions) {
    const q = raw as Record<string, unknown>;

    if (isNewFormat(q)) {
      result.push(q as unknown as Question);
    } else {
      // Legacy format with fields array
      migrated = true;
      const legacy = q as unknown as LegacyQuestion;
      result.push(...convertLegacyQuestion(legacy));
    }
  }

  // Merge default fields: ensure all expected default text fields exist
  const defaults = createDefaultQuestions();
  const merged = result.map((q) => {
    const defaultQ = defaults.find((d) => d.id === q.id);
    if (!defaultQ || !q.isDefault) return q;

    if (q.type === 'text' && defaultQ.type === 'text') {
      const existingIds = new Set((q.textFields || []).map((tf) => tf.id));
      const missing = (defaultQ.textFields || []).filter((tf) => !existingIds.has(tf.id));
      if (missing.length > 0) {
        migrated = true;
        return { ...q, textFields: [...(q.textFields || []), ...missing] };
      }
    }

    if (q.type === 'single_choice' && defaultQ.type === 'single_choice') {
      // Ensure options exist
      if (!q.options || q.options.length === 0) {
        migrated = true;
        return { ...q, options: defaultQ.options };
      }
    }

    return q;
  });

  // Ensure default questions exist at all
  for (const defaultQ of defaults) {
    if (!merged.some((q) => q.id === defaultQ.id)) {
      migrated = true;
      merged.unshift(defaultQ);
    }
  }

  return { questions: merged, migrated };
}
