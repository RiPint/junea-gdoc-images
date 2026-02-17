export type FieldType = 'text' | 'number' | 'yes_no' | 'date' | 'single_choice';

export type FormField = {
  id: string;
  type: FieldType;
  placeholder: string;
  required: boolean;
  options?: string[];
};

export type Question = {
  id: string;
  title: string;
  fields: FormField[];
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
  ATTENDANCE: 'default-field-attendance',
} as const;

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function createDefaultQuestions(): Question[] {
  return [
    {
      id: DEFAULT_QUESTION_IDS.COORDINATES,
      title: 'Vos coordonnées',
      isDefault: true,
      fields: [
        { id: DEFAULT_FIELD_IDS.PRENOM, type: 'text', placeholder: 'Prénom', required: true },
        { id: DEFAULT_FIELD_IDS.NOM, type: 'text', placeholder: 'Nom', required: true },
        { id: DEFAULT_FIELD_IDS.EMAIL, type: 'text', placeholder: 'Email', required: true },
        { id: DEFAULT_FIELD_IDS.TELEPHONE, type: 'text', placeholder: 'Téléphone', required: true },
        { id: DEFAULT_FIELD_IDS.ADDRESS, type: 'text', placeholder: 'Adresse postale', required: false },
      ],
    },
    {
      id: DEFAULT_QUESTION_IDS.ATTENDANCE,
      title: 'Venez-vous ?',
      isDefault: true,
      fields: [
        {
          id: DEFAULT_FIELD_IDS.ATTENDANCE,
          type: 'single_choice',
          placeholder: 'Votre réponse',
          required: true,
          options: ['Oui, avec plaisir', 'Non, malheureusement'],
        },
      ],
    },
  ];
}
