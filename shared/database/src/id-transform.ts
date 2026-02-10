import { encodeId } from "./id-encoder";

/**
 * Transform an object by encoding its `id` field to a string.
 * Also encodes common related ID fields like `menuId`, `categoryId`, etc.
 */
export function transformIds<T extends { id: number }>(
  obj: T
): Omit<T, "id"> & { id: string } {
  return {
    ...obj,
    id: encodeId(obj.id),
  };
}

/**
 * Transform an array of objects by encoding their `id` fields.
 */
export function transformIdsArray<T extends { id: number }>(
  arr: T[]
): Array<Omit<T, "id"> & { id: string }> {
  return arr.map(transformIds);
}

/**
 * Transform a guest object for API response.
 * Encodes id, menuId, categoryId, and nested menu/category objects.
 */
export function transformGuestForResponse<
  T extends {
    id: number;
    menuId?: number | null;
    categoryId?: number | null;
    menu?: { id: number; name: string } | null;
    category?: { id: number; name: string } | null;
  }
>(guest: T) {
  return {
    ...guest,
    id: encodeId(guest.id),
    menuId: guest.menuId ? encodeId(guest.menuId) : null,
    categoryId: guest.categoryId ? encodeId(guest.categoryId) : null,
    menu: guest.menu ? { ...guest.menu, id: encodeId(guest.menu.id) } : null,
    category: guest.category ? { ...guest.category, id: encodeId(guest.category.id) } : null,
  };
}

/**
 * Transform a budget item object for API response.
 * Encodes id and payment IDs.
 */
export function transformBudgetItemForResponse<
  T extends {
    id: number;
    vendorId?: number | null;
    vendor?: { id: number; name: string; category: string } | null;
    payments?: Array<{ id: number; budgetItemId: number; [key: string]: unknown }>;
  }
>(item: T) {
  const { id, vendorId, vendor, payments, ...rest } = item;

  return {
    ...rest,
    id: encodeId(id),
    vendorId: vendorId ? encodeId(vendorId) : null,
    vendor: vendor ? { ...vendor, id: encodeId(vendor.id) } : null,
    payments: payments?.map((payment) => {
      const { id: paymentId, budgetItemId, ...paymentRest } = payment;
      return {
        ...paymentRest,
        id: encodeId(paymentId),
        budgetItemId: encodeId(budgetItemId),
      };
    }),
  };
}

/**
 * Transform a payment object for API response.
 */
export function transformPaymentForResponse<
  T extends { id: number; budgetItemId: number }
>(payment: T): Omit<T, "id" | "budgetItemId"> & {
  id: string;
  budgetItemId: string;
} {
  return {
    ...payment,
    id: encodeId(payment.id),
    budgetItemId: encodeId(payment.budgetItemId),
  };
}

export function transformPotForResponse<
  T extends {
    id: number;
    weddingId: number;
    items?: Array<{ id: number; potId: number }>;
  }
>(pot: T) {
  return {
    ...pot,
    id: encodeId(pot.id),
    weddingId: encodeId(pot.weddingId),
    items: pot.items?.map(item => ({
      ...item,
      id: encodeId(item.id),
      potId: encodeId(item.potId),
    })),
  };
}

export function transformPotItemForResponse<
  T extends { id: number; potId: number }
>(item: T) {
  return {
    ...item,
    id: encodeId(item.id),
    potId: encodeId(item.potId),
  };
}

export function transformContributionForResponse<
  T extends { id: number; potId: number; potItemId?: number | null }
>(contribution: T) {
  return {
    ...contribution,
    id: encodeId(contribution.id),
    potId: encodeId(contribution.potId),
    potItemId: contribution.potItemId ? encodeId(contribution.potItemId) : null,
  };
}
