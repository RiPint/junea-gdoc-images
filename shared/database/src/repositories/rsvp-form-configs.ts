import { eq, isNull, and } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";
import type { RsvpQuestionConfig } from "../schemas/rsvp-form-configs";

export function findRsvpFormConfigByWeddingId(db: Database, weddingId: number) {
  return db.query.rsvpFormConfigs.findFirst({
    where: (configs, { eq, isNull, and }) =>
      and(eq(configs.weddingId, weddingId), isNull(configs.deletedAt)),
  });
}

export type UpsertRsvpFormConfigInput = {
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
  coverImageHeight?: number | null;
  coverImagePosition?: string | null;
  childrenAgeThreshold?: number | null;
};

export async function upsertRsvpFormConfig(
  db: Database,
  weddingId: number,
  input: UpsertRsvpFormConfigInput
) {
  const existing = await findRsvpFormConfigByWeddingId(db, weddingId);

  if (existing) {
    const [updated] = await db
      .update(schema.rsvpFormConfigs)
      .set({
        theme: input.theme,
        coverImage: input.coverImage,
        title: input.title,
        subtitle: input.subtitle,
        questions: input.questions,
        allowPlusOne: input.allowPlusOne,
        allowChildren: input.allowChildren,
        individualResponse: input.individualResponse,
        password: input.password,
        titleFont: input.titleFont,
        backgroundColor: input.backgroundColor,
        textColor: input.textColor,
        accentColor: input.accentColor,
        coverImageHeight: input.coverImageHeight ?? 200,
        coverImagePosition: input.coverImagePosition ?? "center",
        ...(input.childrenAgeThreshold !== undefined && {
          childrenAgeThreshold: input.childrenAgeThreshold,
        }),
      })
      .where(eq(schema.rsvpFormConfigs.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(schema.rsvpFormConfigs)
    .values({
      weddingId,
      theme: input.theme,
      coverImage: input.coverImage,
      title: input.title,
      subtitle: input.subtitle,
      questions: input.questions,
      allowPlusOne: input.allowPlusOne,
      allowChildren: input.allowChildren,
      individualResponse: input.individualResponse,
      password: input.password,
      titleFont: input.titleFont,
      backgroundColor: input.backgroundColor,
      textColor: input.textColor,
      accentColor: input.accentColor,
      coverImageHeight: input.coverImageHeight ?? 200,
      coverImagePosition: input.coverImagePosition ?? "center",
      ...(input.childrenAgeThreshold !== undefined && {
        childrenAgeThreshold: input.childrenAgeThreshold,
      }),
    })
    .returning();
  return created;
}

export async function updateChildrenAgeThreshold(
  db: Database,
  weddingId: number,
  threshold: number
) {
  const existing = await findRsvpFormConfigByWeddingId(db, weddingId);
  if (!existing) return null;

  const [updated] = await db
    .update(schema.rsvpFormConfigs)
    .set({ childrenAgeThreshold: threshold })
    .where(eq(schema.rsvpFormConfigs.id, existing.id))
    .returning();
  return updated;
}

export async function setRsvpFormPublished(
  db: Database,
  weddingId: number,
  isPublished: boolean
) {
  const existing = await findRsvpFormConfigByWeddingId(db, weddingId);
  if (!existing) return null;

  const [updated] = await db
    .update(schema.rsvpFormConfigs)
    .set({ isPublished })
    .where(eq(schema.rsvpFormConfigs.id, existing.id))
    .returning();
  return updated;
}

export async function softDeleteRsvpFormConfig(db: Database, id: number) {
  const [config] = await db
    .update(schema.rsvpFormConfigs)
    .set({ deletedAt: new Date() })
    .where(eq(schema.rsvpFormConfigs.id, id))
    .returning();
  return config;
}
