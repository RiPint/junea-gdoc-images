"use server";

import {
  getDatabase,
  findGuestById,
  createGuest as dbCreateGuest,
  updateGuest as dbUpdateGuest,
  softDeleteGuest,
  decodeId,
  encodeId,
} from "@junea/database";
import { getWeddingId, getOrCreateWeddingId } from "@/lib/wedding";

type CreateGuestInput = {
  name: string;
  telephone?: string;
  address?: string;
  table?: string;
  menuId?: string | null;
};

type UpdateGuestInput = {
  name?: string;
  telephone?: string;
  address?: string;
  table?: string;
  menuId?: string | null;
  attendanceStatus?: "created" | "rsvp_accepted" | "rsvp_declined";
};

export async function createGuest(input: CreateGuestInput) {
  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  if (!input.name || !input.name.trim()) {
    throw new Error("Name is required");
  }

  const db = getDatabase();

  // Decode menuId if provided (it's encoded in the frontend)
  const numericMenuId = input.menuId ? decodeId(input.menuId) : null;

  const guest = await dbCreateGuest(db, {
    weddingId,
    name: input.name.trim(),
    telephone: input.telephone?.trim() || null,
    address: input.address?.trim() || null,
    table: input.table?.trim() || null,
    menuId: numericMenuId,
    attendanceStatus: "created",
  });

  return {
    ...guest,
    id: encodeId(guest.id),
    menuId: guest.menuId ? encodeId(guest.menuId) : null,
    categoryId: guest.categoryId ? encodeId(guest.categoryId) : null,
  };
}

export async function updateGuest(id: string, input: UpdateGuestInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid guest ID");
  }

  const db = getDatabase();

  const existingGuest = await findGuestById(db, numericId);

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
  // Decode menuId if provided (it's encoded in the frontend)
  if (input.menuId !== undefined) updateData.menuId = input.menuId ? decodeId(input.menuId) : null;
  if (input.attendanceStatus !== undefined) updateData.attendanceStatus = input.attendanceStatus;

  const guest = await dbUpdateGuest(db, numericId, updateData);

  return {
    ...guest,
    id: encodeId(guest.id),
    menuId: guest.menuId ? encodeId(guest.menuId) : null,
    categoryId: guest.categoryId ? encodeId(guest.categoryId) : null,
  };
}

export async function deleteGuest(id: string) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid guest ID");
  }

  const db = getDatabase();

  const existingGuest = await findGuestById(db, numericId);

  if (!existingGuest || existingGuest.weddingId !== weddingId) {
    throw new Error("Guest not found");
  }

  await softDeleteGuest(db, numericId);

  return { success: true };
}
