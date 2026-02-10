import { auth } from "@/lib/auth";
import {
  getDatabase,
  findVendorsByWedding,
  findWeddingsByOrganizer,
  encodeId,
} from "@junea/database";

export async function fetchVendorsServer() {
  const session = await auth();

  if (!session?.user?.id) {
    return { data: [], total: 0 };
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return { data: [], total: 0 };
  }

  const weddingId = weddings[0].id;
  const vendors = await findVendorsByWedding(db, weddingId);

  const transformed = vendors.map((vendor) => {
    const budgetItemsCount = vendor.budgetItems.length;
    const totalBudget = vendor.budgetItems.reduce(
      (sum, item) => sum + (item.estimatedAmount ?? 0),
      0
    );

    return {
      id: encodeId(vendor.id),
      name: vendor.name,
      category: vendor.category,
      contact: vendor.contact,
      email: vendor.email,
      phone: vendor.phone,
      notes: vendor.notes,
      budgetItemsCount,
      totalBudget,
    };
  });

  return {
    data: transformed,
    total: transformed.length,
  };
}
