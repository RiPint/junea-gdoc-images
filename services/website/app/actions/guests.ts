"use server";

import { auth } from "@/lib/auth";
import {
  getDatabase,
  findWeddingsByOrganizer,
  findGuestById,
  createGuest as dbCreateGuest,
  updateGuest as dbUpdateGuest,
  softDeleteGuest,
} from "@junea/database";

type CreateGuestInput = {
  name: string;
  telephone?: string;
  address?: string;
  table?: string;
  menuId?: number | null;
};

type UpdateGuestInput = {
  name?: string;
  telephone?: string;
  address?: string;
  table?: string;
  menuId?: number | null;
};

async function getWeddingId(): Promise<number | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return null;
  }

  return weddings[0].id;
}

export async function createGuest(input: CreateGuestInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  if (!input.name || !input.name.trim()) {
    throw new Error("Name is required");
  }

  const db = getDatabase();

  const guest = await dbCreateGuest(db, {
    weddingId,
    name: input.name.trim(),
    telephone: input.telephone?.trim() || null,
    address: input.address?.trim() || null,
    table: input.table?.trim() || null,
    menuId: input.menuId || null,
    attendanceStatus: "created",
  });

  return guest;
}

export async function updateGuest(id: number, input: UpdateGuestInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const existingGuest = await findGuestById(db, id);

  if (!existingGuest || existingGuest.weddingId !== weddingId) {
    throw new Error("Guest not found");
  }

  if (input.name !== undefined && (!input.name || !input.name.trim())) {
    throw new Error("Name cannot be empty");
  }

  const updateData: Record<string, unknown> = {};

  if (input.name !== undefined) updateData.name = input.name.trim();
  if (input.telephone !== undefined) updateData.telephone = input.telephone?.trim() || null;
  if (input.address !== undefined) updateData.address = input.address?.trim() || null;
  if (input.table !== undefined) updateData.table = input.table?.trim() || null;
  if (input.menuId !== undefined) updateData.menuId = input.menuId || null;

  const guest = await dbUpdateGuest(db, id, updateData);

  return guest;
}

export async function deleteGuest(id: number) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const existingGuest = await findGuestById(db, id);

  if (!existingGuest || existingGuest.weddingId !== weddingId) {
    throw new Error("Guest not found");
  }

  await softDeleteGuest(db, id);

  return { success: true };
}
