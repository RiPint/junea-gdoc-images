"use server";

import {
  getDatabase,
  findGuestById,
  createGuest as dbCreateGuest,
  updateGuest as dbUpdateGuest,
  softDeleteGuest,
  dismissDuplicateAlertsByWedding,
  updateRsvpResponseValue,
  decodeId,
  encodeId,
} from "@junea/database";
import { getWeddingId } from "@/lib/wedding";
import { createGuestSchema, updateGuestSchema } from "@/lib/validation";

export async function createGuest(input: {
  name: string;
  email?: string;
  telephone?: string;
  address?: string;
  table?: string;
  menuId?: string | null;
}) {
  const parsed = createGuestSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  // Decode menuId if provided (it's encoded in the frontend)
  const numericMenuId = data.menuId ? decodeId(data.menuId) : null;

  const guest = await dbCreateGuest(db, {
    weddingId,
    name: data.name,
    email: data.email || null,
    contact: data.email || null,
    telephone: data.telephone || null,
    address: data.address || null,
    table: data.table || null,
    menuId: numericMenuId,
    attendanceStatus: "created",
  });

  return {
    ...guest,
    id: encodeId(guest.id),
    menuId: guest.menuId ? encodeId(guest.menuId) : null,
  };
}

export async function updateGuest(id: string, input: {
  name?: string;
  email?: string;
  telephone?: string;
  contact?: string;
  address?: string;
  table?: string;
  infoText?: string;
  menuId?: string | null;
  attendanceStatus?: "created" | "rsvp_accepted" | "rsvp_declined";
}) {
  const parsed = updateGuestSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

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

  const updateData: Record<string, unknown> = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) {
    updateData.email = data.email || null;
    updateData.contact = data.email || null;
  }
  if (data.telephone !== undefined) updateData.telephone = data.telephone || null;
  if (data.contact !== undefined) updateData.contact = data.contact || null;
  if (data.address !== undefined) updateData.address = data.address || null;
  if (data.table !== undefined) updateData.table = data.table || null;
  if (data.infoText !== undefined) updateData.infoText = data.infoText || null;
  // Decode menuId if provided (it's encoded in the frontend)
  if (data.menuId !== undefined) updateData.menuId = data.menuId ? decodeId(data.menuId) : null;
  if (data.attendanceStatus !== undefined) updateData.attendanceStatus = data.attendanceStatus;

  const guest = await dbUpdateGuest(db, numericId, updateData);

  return {
    ...guest,
    id: encodeId(guest.id),
    menuId: guest.menuId ? encodeId(guest.menuId) : null,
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

export async function updateCustomAnswer(guestId: string, fieldId: string, value: string) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(guestId);
  if (numericId === null) {
    throw new Error("Invalid guest ID");
  }

  const db = getDatabase();

  const existingGuest = await findGuestById(db, numericId);

  if (!existingGuest || existingGuest.weddingId !== weddingId) {
    throw new Error("Guest not found");
  }

  await updateRsvpResponseValue(db, numericId, fieldId, value);

  return { success: true };
}

export async function dismissDuplicateAlerts() {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();
  await dismissDuplicateAlertsByWedding(db, weddingId);

  return { success: true };
}
