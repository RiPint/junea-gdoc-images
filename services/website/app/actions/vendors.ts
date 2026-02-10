"use server";

import {
  getDatabase,
  findVendorById,
  createVendor as dbCreateVendor,
  updateVendor as dbUpdateVendor,
  softDeleteVendor,
  updateBudgetItem as dbUpdateBudgetItem,
  findBudgetItemsByWedding,
  decodeId,
  encodeId,
  type NewVendor,
  type VendorCategory,
} from "@junea/database";
import { getWeddingId, getOrCreateWeddingId } from "@/lib/wedding";

type CreateVendorInput = {
  name: string;
  category: VendorCategory;
  contact?: string;
  email?: string;
  phone?: string;
  notes?: string;
};

type UpdateVendorInput = Partial<CreateVendorInput>;

export async function createVendor(input: CreateVendorInput) {
  const weddingId = await getOrCreateWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();

  const newVendor: NewVendor = {
    weddingId,
    name: input.name,
    category: input.category,
    contact: input.contact,
    email: input.email,
    phone: input.phone,
    notes: input.notes,
  };

  const vendor = await dbCreateVendor(db, newVendor);

  return { ...vendor, id: encodeId(vendor.id) };
}

export async function updateVendor(id: string, input: UpdateVendorInput) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid vendor ID");
  }

  const db = getDatabase();

  const existingVendor = await findVendorById(db, numericId);

  if (!existingVendor || existingVendor.weddingId !== weddingId) {
    throw new Error("Vendor not found");
  }

  const vendor = await dbUpdateVendor(db, numericId, {
    name: input.name,
    category: input.category,
    contact: input.contact,
    email: input.email,
    phone: input.phone,
    notes: input.notes,
  });

  return { ...vendor, id: encodeId(vendor.id) };
}

export async function deleteVendor(id: string) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid vendor ID");
  }

  const db = getDatabase();

  const existingVendor = await findVendorById(db, numericId);

  if (!existingVendor || existingVendor.weddingId !== weddingId) {
    throw new Error("Vendor not found");
  }

  // Nullify vendorId on linked budget items
  const budgetItems = await findBudgetItemsByWedding(db, weddingId);
  for (const item of budgetItems) {
    if (item.vendorId === numericId) {
      await dbUpdateBudgetItem(db, item.id, { vendorId: null });
    }
  }

  const vendor = await softDeleteVendor(db, numericId);

  return { ...vendor, id: encodeId(vendor.id) };
}
