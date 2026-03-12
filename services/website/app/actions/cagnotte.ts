"use server";

import { z } from "zod";
import {
  getDatabase,
  findPotByWedding,
  findPotByWeddingFull,
  createPot,
  updatePot,
  findPotItemsByPot,
  createPotItem,
  updatePotItem,
  softDeletePotItem,
  reorderPotItems,
  findContributionsByPot,
  getContributionStats,
  encodeId,
  decodeIdOrThrow,
  transformPotForResponse,
  transformPotItemForResponse,
  transformContributionForResponse,
} from "@junea/database";
import { getWeddingId } from "@/lib/wedding";
import {
  createCoupleAccount,
  createPotWallet,
  linkBankAccount as whaLinkBankAccount,
  initiateCashOut as whaInitiateCashOut,
  getWalletBalance,
  deleteAccount as whaDeleteAccount,
} from "@/lib/wha/wha-service";

export type SaveCagnotteConfigInput = {
  title: string;
  description: string;
  objective: string | null;
  goal: number;
  mode: string;
  theme: string;
  coverImage: string | null;
  coverImageHeight?: number;
  coverImagePosition?: string;
  titleFont?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  accentColor?: string | null;
};

const VALID_MODES = ["free", "gift_list", "both"];
const VALID_THEMES = ["elegant", "dolce_vita", "romantique", "boheme"];

export async function getCagnotteConfig() {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  const db = getDatabase();
  const pot = await findPotByWeddingFull(db, weddingId);

  if (!pot) {
    return null;
  }

  const stats = await getContributionStats(db, pot.id);

  return {
    ...transformPotForResponse(pot),
    stats: {
      totalAmount: stats.totalAmount,
      count: stats.count,
      percentOfGoal: pot.goal > 0 ? Math.round((stats.totalAmount / pot.goal) * 100) : 0,
    },
  };
}

export async function saveCagnotteConfig(
  input: SaveCagnotteConfigInput
): Promise<{ success: boolean; error?: string }> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized or no wedding found" };
  }

  // Validate inputs
  const mode = VALID_MODES.includes(input.mode) ? input.mode : "free";
  const theme = VALID_THEMES.includes(input.theme) ? input.theme : "elegant";
  const title = typeof input.title === "string" ? input.title.slice(0, 200) : "";
  const description = typeof input.description === "string" ? input.description.slice(0, 5000) : "";
  const objective = input.objective && typeof input.objective === "string" ? input.objective.slice(0, 500) : null;
  const goal = Number.isFinite(input.goal) && input.goal >= 0 ? input.goal : 0;

  const db = getDatabase();

  try {
    const existingPot = await findPotByWedding(db, weddingId);

    const coverImageHeight = Number.isFinite(input.coverImageHeight) && input.coverImageHeight! >= 80 && input.coverImageHeight! <= 400
      ? input.coverImageHeight!
      : 200;
    const coverImagePosition = ["top", "center", "bottom"].includes(input.coverImagePosition ?? "")
      ? input.coverImagePosition!
      : "center";

    const potData = {
      title,
      description,
      objective,
      goal,
      mode,
      theme,
      coverImage: input.coverImage,
      coverImageHeight,
      coverImagePosition,
      titleFont: input.titleFont ?? null,
      backgroundColor: input.backgroundColor ?? null,
      textColor: input.textColor ?? null,
      accentColor: input.accentColor ?? null,
    };

    if (existingPot) {
      await updatePot(db, existingPot.id, potData);
    } else {
      await createPot(db, { weddingId, ...potData });
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to save cagnotte config:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: "Failed to save configuration" };
  }
}

export async function publishCagnotte(): Promise<{
  success: boolean;
  shareToken?: string;
  error?: string;
}> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot) {
    return { success: false, error: "No cagnotte found" };
  }

  if (!pot.whaWalletId) {
    return { success: false, error: "Payment account must be configured before publishing" };
  }

  try {
    await updatePot(db, pot.id, { isPublished: true });
    return { success: true, shareToken: encodeId(weddingId) };
  } catch (error) {
    console.error("Failed to publish cagnotte:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: "Failed to publish" };
  }
}

export async function toggleCagnotteVisibility(): Promise<{
  success: boolean;
  isPublished?: boolean;
  error?: string;
}> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot) {
    return { success: false, error: "No cagnotte found" };
  }

  // When publishing, require payment account
  if (!pot.isPublished && !pot.whaWalletId) {
    return { success: false, error: "Payment account must be configured before publishing" };
  }

  try {
    await updatePot(db, pot.id, { isPublished: !pot.isPublished });
    return { success: true, isPublished: !pot.isPublished };
  } catch (error) {
    console.error("Failed to toggle cagnotte visibility:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: "Failed to toggle visibility" };
  }
}

export async function getCagnotteShareToken(): Promise<string | null> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  return encodeId(weddingId);
}

export async function addGiftItem(input: {
  title: string;
  description?: string | null;
  targetAmount: number;
  imageUrl?: string | null;
}) {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot) {
    return null;
  }

  // Validate inputs
  if (!input.title || typeof input.title !== "string" || input.title.length > 200) return null;
  if (!Number.isFinite(input.targetAmount) || input.targetAmount < 0 || input.targetAmount > 100000) return null;

  const existingItems = await findPotItemsByPot(db, pot.id);
  const maxSortOrder = existingItems.reduce(
    (max, item) => Math.max(max, item.sortOrder),
    -1
  );

  const item = await createPotItem(db, {
    potId: pot.id,
    title: input.title.slice(0, 200),
    description: input.description ? String(input.description).slice(0, 2000) : null,
    targetAmount: input.targetAmount,
    imageUrl: input.imageUrl ?? null,
    sortOrder: maxSortOrder + 1,
  });

  return transformPotItemForResponse(item);
}

export async function updateGiftItem(
  id: string,
  input: {
    title?: string;
    description?: string | null;
    targetAmount?: number;
    imageUrl?: string | null;
  }
) {
  const weddingId = await getWeddingId();
  if (!weddingId) return null;

  const numericId = decodeIdOrThrow(id, "gift item");
  const db = getDatabase();

  // Verify item belongs to user's pot
  const pot = await findPotByWedding(db, weddingId);
  if (!pot) return null;

  const potItems = await findPotItemsByPot(db, pot.id);
  if (!potItems.some((item) => item.id === numericId)) return null;

  // Validate inputs
  if (input.title !== undefined && (typeof input.title !== "string" || input.title.length > 200)) return null;
  if (input.targetAmount !== undefined && (!Number.isFinite(input.targetAmount) || input.targetAmount < 0)) return null;

  const item = await updatePotItem(db, numericId, input);
  return transformPotItemForResponse(item);
}

export async function deleteGiftItem(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const weddingId = await getWeddingId();
  if (!weddingId) return { success: false, error: "Unauthorized" };

  const numericId = decodeIdOrThrow(id, "gift item");
  const db = getDatabase();

  // Verify item belongs to user's pot
  const pot = await findPotByWedding(db, weddingId);
  if (!pot) return { success: false, error: "No cagnotte found" };

  const potItems = await findPotItemsByPot(db, pot.id);
  if (!potItems.some((item) => item.id === numericId)) {
    return { success: false, error: "Item not found" };
  }

  try {
    await softDeletePotItem(db, numericId);
    return { success: true };
  } catch (error) {
    console.error("Failed to delete gift item:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: "Failed to delete item" };
  }
}

export async function reorderGiftItems(
  ids: string[]
): Promise<{ success: boolean; error?: string }> {
  const weddingId = await getWeddingId();
  if (!weddingId) return { success: false, error: "Unauthorized" };

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);
  if (!pot) return { success: false, error: "No cagnotte found" };

  // Verify all items belong to user's pot
  const potItems = await findPotItemsByPot(db, pot.id);
  const potItemIds = new Set(potItems.map((item) => item.id));

  const items = ids.map((id, index) => ({
    id: decodeIdOrThrow(id, "gift item"),
    sortOrder: index,
  }));

  if (!items.every((item) => potItemIds.has(item.id))) {
    return { success: false, error: "Invalid items" };
  }

  try {
    await reorderPotItems(db, items);
    return { success: true };
  } catch (error) {
    console.error("Failed to reorder gift items:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: "Failed to reorder items" };
  }
}

export async function getCagnotteContributions() {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return [];
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot) {
    return [];
  }

  const contributions = await findContributionsByPot(db, pot.id);
  return contributions.map(transformContributionForResponse);
}

export async function getCagnotteStats() {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot) {
    return null;
  }

  const stats = await getContributionStats(db, pot.id);

  return {
    totalAmount: stats.totalAmount,
    count: stats.count,
    percentOfGoal: pot.goal > 0 ? Math.round((stats.totalAmount / pot.goal) * 100) : 0,
  };
}

const setupPaymentAccountSchema = z.object({
  firstName: z.string().min(1).max(50).trim(),
  lastName: z.string().min(1).max(50).trim(),
  email: z.string().email().max(254),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format")
    .optional(),
});

export async function setupPaymentAccount(input: {
  firstName: string;
  lastName: string;
  email: string;
  birthDate?: string;
}): Promise<{ success: boolean; kycStatus?: string; error?: string }> {
  const parsed = setupPaymentAccountSchema.safeParse(input);
  if (!parsed.success) {
    console.error("[setupPaymentAccount] invalid input:", parsed.error.flatten());
    return { success: false, error: "Invalid input" };
  }
  const data = parsed.data;

  const weddingId = await getWeddingId();

  if (!weddingId) {
    console.error("[setupPaymentAccount] no weddingId");
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot) {
    console.error("[setupPaymentAccount] no pot found for weddingId:", weddingId);
    return { success: false, error: "No cagnotte found" };
  }

  try {
    console.log("[setupPaymentAccount] creating W-HA account for:", data.email);
    const account = await createCoupleAccount({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      birthDate: data.birthDate,
      birthCity: "Paris",
      birthCountry: "FRA",
    });
    console.log("[setupPaymentAccount] account created:", account.id);

    const wallet = await createPotWallet(account.id);
    console.log("[setupPaymentAccount] wallet created:", wallet.id);

    await updatePot(db, pot.id, {
      whaAccountId: account.id,
      whaWalletId: wallet.id,
      kycStatus: "pending",
    });

    console.log("[setupPaymentAccount] SUCCESS");
    return { success: true, kycStatus: "pending" };
  } catch (error) {
    console.error("[setupPaymentAccount] FAILED:", error instanceof Error ? error.stack : error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to create payment account" };
  }
}

export async function getPaymentAccountStatus() {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return null;
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot) {
    return null;
  }

  return {
    kycStatus: pot.kycStatus,
    hasAccount: !!pot.whaAccountId,
    hasWallet: !!pot.whaWalletId,
    hasBankAccount: !!pot.whaBankAccountId,
  };
}

export async function deletePaymentAccount(): Promise<{
  success: boolean;
  error?: string;
}> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot || !pot.whaAccountId) {
    return { success: false, error: "No payment account found" };
  }

  try {
    await whaDeleteAccount(pot.whaAccountId);
    await updatePot(db, pot.id, {
      whaAccountId: null,
      whaWalletId: null,
      whaBankAccountId: null,
      kycStatus: null,
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to delete payment account:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete account" };
  }
}

const linkBankAccountSchema = z.object({
  iban: z
    .string()
    .transform((v) => v.replace(/\s/g, "").toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/, "Invalid IBAN")),
  bic: z
    .string()
    .transform((v) => v.replace(/\s/g, "").toUpperCase())
    .pipe(
      z.string().regex(/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/, "Invalid BIC")
    ),
});

export async function linkBankAccountAction(
  iban: string,
  bic: string
): Promise<{ success: boolean; error?: string }> {
  const parsed = linkBankAccountSchema.safeParse({ iban, bic });
  if (!parsed.success) {
    return { success: false, error: "Invalid IBAN or BIC" };
  }
  const data = parsed.data;

  const weddingId = await getWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot || !pot.whaAccountId) {
    return { success: false, error: "No payment account found" };
  }

  try {
    const bankAccount = await whaLinkBankAccount({
      accountId: pot.whaAccountId,
      iban: data.iban,
      bic: data.bic,
      holderName: "Titulaire du compte",
    });

    await updatePot(db, pot.id, {
      whaBankAccountId: bankAccount.id,
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to link bank account:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: "Failed to link bank account" };
  }
}

const cashOutSchema = z
  .number()
  .finite()
  .positive()
  .min(1, "Minimum withdrawal is 1 EUR")
  .max(50000, "Maximum withdrawal is 50,000 EUR");

export async function initiateCashOutAction(
  amount: number
): Promise<{ success: boolean; error?: string }> {
  const parsed = cashOutSchema.safeParse(amount);
  if (!parsed.success) {
    return { success: false, error: "Invalid amount" };
  }
  const validatedAmount = Math.round(parsed.data * 100) / 100;

  const weddingId = await getWeddingId();

  if (!weddingId) {
    return { success: false, error: "Unauthorized" };
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot || !pot.whaWalletId || !pot.whaBankAccountId) {
    return { success: false, error: "Payment account not fully configured" };
  }

  try {
    // Verify balance before withdrawal
    const balance = await getWalletBalance(pot.whaWalletId);
    if (validatedAmount > balance) {
      return { success: false, error: "Insufficient balance" };
    }

    const partnerRef = `REF-CO-${Date.now()}`;
    await whaInitiateCashOut(pot.whaWalletId, pot.whaBankAccountId, validatedAmount, partnerRef);
    return { success: true };
  } catch (error) {
    console.error("Failed to initiate cash out:", error instanceof Error ? error.message : "Unknown error");
    return { success: false, error: "Failed to initiate withdrawal" };
  }
}
