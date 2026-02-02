"use server";

import {
  getDatabase,
  findRsvpFormConfigByWeddingId,
  upsertRsvpFormConfig as dbUpsertRsvpFormConfig,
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
