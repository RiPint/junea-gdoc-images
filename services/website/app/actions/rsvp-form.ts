"use server";

import {
  getDatabase,
  findRsvpFormConfigByWeddingId,
  upsertRsvpFormConfig as dbUpsertRsvpFormConfig,
  updateChildrenAgeThreshold as dbUpdateChildrenAgeThreshold,
  setRsvpFormPublished as dbSetRsvpFormPublished,
  encodeId,
  type RsvpQuestionConfig,
} from "@junea/database";
import { getWeddingId } from "@/lib/wedding";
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
  accentColor?: string | null;
  coverImageHeight?: number;
  coverImagePosition?: string;
  childrenAgeThreshold?: number;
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
  accentColor: string | null;
  coverImageHeight: number;
  coverImagePosition: string;
  childrenAgeThreshold: number;
  isPublished: boolean;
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

  const weddingId = await getWeddingId();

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
      accentColor: data.accentColor ?? null,
      coverImageHeight: data.coverImageHeight,
      coverImagePosition: data.coverImagePosition,
      childrenAgeThreshold: data.childrenAgeThreshold,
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
    accentColor: config.accentColor,
    coverImageHeight: config.coverImageHeight ?? 200,
    coverImagePosition: config.coverImagePosition ?? "center",
    childrenAgeThreshold: config.childrenAgeThreshold ?? 12,
    isPublished: config.isPublished,
  };
}

export async function saveChildrenAgeThreshold(
  threshold: number
): Promise<{ success: boolean; error?: string }> {
  if (!Number.isInteger(threshold) || threshold < 1 || threshold > 25) {
    return { success: false, error: "Invalid threshold" };
  }

  const weddingId = await getWeddingId();
  if (!weddingId) {
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  await dbUpdateChildrenAgeThreshold(db, weddingId, threshold);
  return { success: true };
}

export async function toggleRsvpFormVisibility(): Promise<{
  success: boolean;
  isPublished?: boolean;
  error?: string;
}> {
  const weddingId = await getWeddingId();
  if (!weddingId) {
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  const config = await findRsvpFormConfigByWeddingId(db, weddingId);
  if (!config) {
    return { success: false, error: "No RSVP form found" };
  }

  const updated = await dbSetRsvpFormPublished(db, weddingId, !config.isPublished);
  if (!updated) {
    return { success: false, error: "Failed to update visibility" };
  }

  return { success: true, isPublished: updated.isPublished };
}

export async function getWeddingShareToken(): Promise<string | null> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  return encodeId(weddingId);
}
