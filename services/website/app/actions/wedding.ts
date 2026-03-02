"use server";

import { revalidatePath } from "next/cache";
import { getDatabase, updateWedding, encodeId } from "@junea/database";
import { getWeddingId, getOrCreateWeddingId } from "@/lib/wedding";
import { updateWeddingSchema, completeSetupSchema } from "@/lib/validation";

export async function updateWeddingDetails(input: {
  weddingDate?: Date | null;
  location?: string | null;
  name?: string;
}) {
  const parsed = updateWeddingSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const updateData: { weddingDate?: Date | null; location?: string | null; name?: string } = {};

  if (data.weddingDate !== undefined) {
    updateData.weddingDate = data.weddingDate;
  }

  if (data.location !== undefined) {
    updateData.location = data.location;
  }

  if (data.name !== undefined) {
    updateData.name = data.name;
  }

  const wedding = await updateWedding(db, weddingId, updateData);

  // Encode the ID before returning to frontend
  return {
    ...wedding,
    id: encodeId(wedding.id),
  };
}

export async function completeSetup(input: {
  firstName: string;
  partnerName: string;
  weddingDate?: Date | null;
  location?: string | null;
}) {
  const parsed = completeSetupSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized");
  }

  const db = getDatabase();

  const updateData: {
    name: string;
    setupCompleted: boolean;
    weddingDate?: Date | null;
    location?: string | null;
  } = {
    name: `${data.firstName} & ${data.partnerName}`,
    setupCompleted: true,
  };

  if (data.weddingDate !== undefined) {
    updateData.weddingDate = data.weddingDate;
  }

  if (data.location !== undefined) {
    updateData.location = data.location;
  }

  const wedding = await updateWedding(db, weddingId, updateData);

  // Invalidate cached layouts/pages so setup guards read the latest state immediately
  revalidatePath("/", "layout");
  revalidatePath("/en", "layout");
  revalidatePath("/setup");
  revalidatePath("/en/setup");

  return {
    ...wedding,
    id: encodeId(wedding.id),
  };
}
