export type FieldType = 'text' | 'number' | 'yes_no' | 'date';

export type FormField = {
  id: string;
  type: FieldType;
  placeholder: string;
  required: boolean;
};

export type Question = {
  id: string;
  title: string;
  fields: FormField[];
};

export type FormConfig = {
  theme: string;
  coverImage: string | null;
  title: string;
  subtitle: string;
  questions: Question[];
};

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function createDefaultQuestions(): Question[] {
  return [
    {
      id: generateId(),
      title: 'Vos coordonnées',
      fields: [
        { id: generateId(), type: 'text', placeholder: 'Prénom', required: true },
        { id: generateId(), type: 'text', placeholder: 'Nom', required: true },
        { id: generateId(), type: 'text', placeholder: 'Email', required: true },
        { id: generateId(), type: 'text', placeholder: 'Téléphone', required: true },
      ],
    },
    {
      id: generateId(),
      title: 'Venez-vous ?',
      fields: [
        { id: generateId(), type: 'yes_no', placeholder: 'Oui, avec plaisir', required: true },
        { id: generateId(), type: 'yes_no', placeholder: 'Non, malheureusement', required: true },
      ],
    },
  ];
}
