"use server";

import { getDatabase, updateWedding, encodeId } from "@junea/database";
import { getWeddingId } from "@/lib/wedding";

type UpdateWeddingDetailsInput = {
  weddingDate?: Date | null;
  location?: string | null;
  name?: string;
};

export async function updateWeddingDetails(input: UpdateWeddingDetailsInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const updateData: { weddingDate?: Date | null; location?: string | null; name?: string } = {};

  if (input.weddingDate !== undefined) {
    updateData.weddingDate = input.weddingDate;
  }

  if (input.location !== undefined) {
    updateData.location = input.location;
  }

  if (input.name !== undefined) {
    updateData.name = input.name;
  }

  const wedding = await updateWedding(db, weddingId, updateData);

  // Encode the ID before returning to frontend
  return {
    ...wedding,
    id: encodeId(wedding.id),
  };
}
