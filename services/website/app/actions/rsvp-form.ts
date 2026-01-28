"use server";

import {
  getDatabase,
  findRsvpFormConfigByWeddingId,
  upsertRsvpFormConfig as dbUpsertRsvpFormConfig,
  findGuestsByWedding,
  findRsvpResponsesByWedding,
  encodeId,
  type RsvpQuestionConfig,
} from "@junea/database";
import { getWeddingId, getOrCreateWeddingId } from "@/lib/wedding";

export type SaveRsvpFormConfigInput = {
  theme: string;
  coverImage: string | null;
  title: string;
  subtitle: string;
  questions: RsvpQuestionConfig[];
  allowPlusOne?: boolean;
  allowChildren?: boolean;
};

export type RsvpFormConfigResult = {
  id: string;
  theme: string;
  coverImage: string | null;
  title: string;
  subtitle: string;
  questions: RsvpQuestionConfig[];
  allowPlusOne: boolean;
  allowChildren: boolean;
} | null;

export async function saveRsvpFormConfig(
  input: SaveRsvpFormConfigInput
): Promise<{ success: boolean; error?: string }> {
  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized or no wedding found" };
  }

  const db = getDatabase();

  try {
    await dbUpsertRsvpFormConfig(db, weddingId, {
      theme: input.theme,
      coverImage: input.coverImage,
      title: input.title,
      subtitle: input.subtitle,
      questions: input.questions,
      allowPlusOne: input.allowPlusOne ?? true,
      allowChildren: input.allowChildren ?? true,
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to save RSVP form config:", error);
    return { success: false, error: "Failed to save configuration" };
  }
}

export async function getRsvpFormConfig(): Promise<RsvpFormConfigResult> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  const db = getDatabase();
  const config = await findRsvpFormConfigByWeddingId(db, weddingId);

  if (!config) {
    return null;
  }

  return {
    id: encodeId(config.id),
    theme: config.theme,
    coverImage: config.coverImage,
    title: config.title,
    subtitle: config.subtitle,
    questions: config.questions,
    allowPlusOne: config.allowPlusOne,
    allowChildren: config.allowChildren,
  };
}

export async function getWeddingShareToken(): Promise<string | null> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  return encodeId(weddingId);
}

export type CustomQuestion = {
  id: string;
  label: string;
};

export type RsvpGuestResponse = {
  guestId: string;
  guestName: string;
  guestEmail: string | null;
  guestTelephone: string | null;
  attendanceStatus: "rsvp_accepted" | "rsvp_declined";
  submittedAt: Date;
  customAnswers: Record<string, string>; // fieldId -> value
};

export type RsvpResponsesData = {
  customQuestions: CustomQuestion[];
  guests: RsvpGuestResponse[];
};

export async function getRsvpResponses(): Promise<RsvpResponsesData> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return { customQuestions: [], guests: [] };
  }

  const db = getDatabase();
  
  // Fetch guests, custom responses, and form config in parallel
  const [guests, customResponses, formConfig] = await Promise.all([
    findGuestsByWedding(db, weddingId),
    findRsvpResponsesByWedding(db, weddingId),
    findRsvpFormConfigByWeddingId(db, weddingId),
  ]);

  // Build a map of field IDs to labels from form config
  const fieldLabels = new Map<string, string>();
  if (formConfig?.questions) {
    for (const question of formConfig.questions) {
      // Skip default questions (coordinates and attendance)
      if (question.id === "default-coordinates" || question.id === "default-attendance") {
        continue;
      }
      // Map each field's ID to its placeholder (the actual question text)
      for (const field of question.fields) {
        fieldLabels.set(field.id, field.placeholder || question.title || "Question");
      }
    }
  }

  // Group custom responses by guestId -> fieldId -> value
  // Also collect all unique field IDs and track first value for unknown fields
  const allFieldIds = new Set<string>();
  const firstValueByField = new Map<string, string>();
  const responsesByGuest = new Map<number, Record<string, string>>();
  for (const response of customResponses) {
    if (!responsesByGuest.has(response.guestId)) {
      responsesByGuest.set(response.guestId, {});
    }
    responsesByGuest.get(response.guestId)![response.fieldId] = response.value;
    allFieldIds.add(response.fieldId);
    // Track first value for fields without labels (for hint)
    if (!firstValueByField.has(response.fieldId)) {
      firstValueByField.set(response.fieldId, response.value);
    }
  }

  // Build custom questions list from all field IDs found in responses
  const customQuestions: CustomQuestion[] = Array.from(allFieldIds).map((id) => {
    const configLabel = fieldLabels.get(id);
    if (configLabel) {
      return { id, label: configLabel };
    }
    // For unknown fields, use the field ID as label
    return { id, label: id };
  });

  // Filter to only guests who responded via RSVP form
  const rsvpGuests = guests.filter(
    (guest) =>
      guest.attendanceStatus === "rsvp_accepted" ||
      guest.attendanceStatus === "rsvp_declined"
  );

  // Sort by most recent first (using updatedAt since that's when they last responded)
  const guestResponses = rsvpGuests
    .map((guest) => ({
      guestId: encodeId(guest.id),
      guestName: guest.name,
      guestEmail: guest.contact || null,
      guestTelephone: guest.telephone || null,
      attendanceStatus: guest.attendanceStatus as "rsvp_accepted" | "rsvp_declined",
      submittedAt: guest.updatedAt,
      customAnswers: responsesByGuest.get(guest.id) || {},
    }))
    .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());

  return {
    customQuestions,
    guests: guestResponses,
  };
}
