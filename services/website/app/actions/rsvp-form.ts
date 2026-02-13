"use server";

import {
  getDatabase,
  findRsvpFormConfigByWeddingId,
  upsertRsvpFormConfig as dbUpsertRsvpFormConfig,
  encodeId,
  type RsvpQuestionConfig,
} from "@junea/database";
import { getWeddingId, getOrCreateWeddingId } from "@/lib/wedding";
import { saveRsvpFormConfigSchema } from "@/lib/validation";

export type SaveRsvpFormConfigInput = {
  theme: string;
  coverImage: string | null;
  title: string;
  subtitle: string;
  questions: RsvpQuestionConfig[];
  allowPlusOne?: boolean;
  allowChildren?: boolean;
  individualResponse?: boolean;
  password?: string | null;
  titleFont?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  coverImageHeight?: number;
  coverImagePosition?: string;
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
  individualResponse: boolean;
  password: string | null;
  titleFont: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  coverImageHeight: number;
  coverImagePosition: string;
} | null;

export async function saveRsvpFormConfig(
  input: SaveRsvpFormConfigInput
): Promise<{ success: boolean; error?: string }> {
  const parsed = saveRsvpFormConfigSchema.safeParse(input);
  if (!parsed.success) {
    console.error("RSVP form validation error:", parsed.error.flatten());
    return { success: false, error: "Invalid input" };
  }
  const data = parsed.data;

  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized or no wedding found" };
  }

  const db = getDatabase();

  try {
    await dbUpsertRsvpFormConfig(db, weddingId, {
      theme: data.theme,
      coverImage: data.coverImage,
      title: data.title,
      subtitle: data.subtitle,
      questions: data.questions as RsvpQuestionConfig[],
      allowPlusOne: data.allowPlusOne ?? true,
      allowChildren: data.allowChildren ?? true,
      individualResponse: data.individualResponse ?? false,
      password: data.password ?? null,
      titleFont: data.titleFont ?? null,
      backgroundColor: data.backgroundColor ?? null,
      textColor: data.textColor ?? null,
      coverImageHeight: data.coverImageHeight,
      coverImagePosition: data.coverImagePosition,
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
    individualResponse: config.individualResponse,
    password: config.password,
    titleFont: config.titleFont,
    backgroundColor: config.backgroundColor,
    textColor: config.textColor,
    coverImageHeight: config.coverImageHeight ?? 200,
    coverImagePosition: config.coverImagePosition ?? "center",
  };
}

export async function getWeddingShareToken(): Promise<string | null> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  return encodeId(weddingId);
}
