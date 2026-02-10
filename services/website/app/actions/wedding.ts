"use server";

import { getDatabase, updateWedding, encodeId } from "@junea/database";
import { getWeddingId } from "@/lib/wedding";
import { updateWeddingSchema } from "@/lib/validation";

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
