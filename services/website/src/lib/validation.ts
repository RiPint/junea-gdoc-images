import { z } from "zod";

// ── Wedding ──────────────────────────────────────────────────────────

export const updateWeddingSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  location: z.string().max(500).trim().nullable().optional(),
  weddingDate: z
    .union([z.coerce.date(), z.null()])
    .optional(),
});

export const createWeddingSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
});

export const completeSetupSchema = z.object({
  firstName: z.string().min(1).max(100).trim(),
  partnerName: z.string().min(1).max(100).trim(),
  weddingDate: z.union([z.coerce.date(), z.null()]).optional(),
  location: z.string().max(500).trim().nullable().optional(),
});

// ── Guests ───────────────────────────────────────────────────────────

export const createGuestSchema = z.object({
  name: z.string().min(1).max(255).trim(),
  email: z.string().email().max(255).optional().or(z.literal("")),
  telephone: z.string().max(30).trim().optional(),
  address: z.string().max(255).trim().optional(),
  table: z.string().max(255).trim().optional(),
  menuId: z.string().nullable().optional(),
});

const attendanceStatuses = [
  "created",
  "rsvp_sent_sms",
  "rsvp_sent_email",
  "seen",
  "rsvp_declined",
  "rsvp_accepted",
  "guest_cancelled",
  "admin_cancelled",
] as const;

export const updateGuestSchema = z.object({
  name: z.string().min(1).max(255).trim().optional(),
  email: z.string().email().max(255).optional().or(z.literal("")),
  telephone: z.string().max(30).trim().optional(),
  contact: z.string().max(255).trim().optional(),
  address: z.string().max(255).trim().optional(),
  table: z.string().max(255).trim().optional(),
  infoText: z.string().max(255).trim().optional(),
  menuId: z.string().nullable().optional(),
  attendanceStatus: z.enum(attendanceStatuses).optional(),
});

// ── Todos ───────────────────────────────────────────────────────────

const todoStatuses = ["todo", "in_progress", "completed"] as const;

export const createTodoSchema = z.object({
  title: z.string().min(1).max(255).trim(),
});

export const updateTodoSchema = z.object({
  title: z.string().min(1).max(255).trim().optional(),
  status: z.enum(todoStatuses).optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

// ── Budget ───────────────────────────────────────────────────────────

const budgetItemStatuses = ["pending", "to_pay", "deposit_paid", "paid"] as const;

export const createBudgetItemSchema = z.object({
  title: z.string().min(1).max(255).trim(),
  vendorId: z.string().optional(),
  estimatedAmount: z.number().finite().min(0).max(1_000_000).optional(),
  status: z.enum(budgetItemStatuses).optional(),
  notes: z.string().max(5000).optional(),
  dueDate: z.coerce.date().optional(),
});

export const createBudgetItemWithDepositSchema = z.object({
  title: z.string().min(1).max(255).trim(),
  vendorId: z.string().optional(),
  estimatedAmount: z.number().finite().min(0).max(1_000_000).optional(),
  status: z.enum(budgetItemStatuses).optional(),
  depositAmount: z.number().finite().min(0).max(1_000_000).optional(),
});

export const updateBudgetItemSchema = z.object({
  title: z.string().min(1).max(255).trim().optional(),
  vendorId: z.string().optional(),
  estimatedAmount: z.number().finite().min(0).max(1_000_000).optional(),
  status: z.enum(budgetItemStatuses).optional(),
  notes: z.string().max(5000).optional(),
  dueDate: z.coerce.date().optional(),
  depositAmount: z.number().finite().min(0).max(1_000_000).optional(),
});

export const createPaymentSchema = z.object({
  budgetItemId: z.string().min(1),
  amount: z.number().finite().positive().max(1_000_000),
  paidAt: z.coerce.date().optional(),
  method: z.string().max(100).optional(),
  reference: z.string().max(255).optional(),
  notes: z.string().max(5000).optional(),
});

// ── Vendors ──────────────────────────────────────────────────────────

const vendorCategories = [
  "traiteur",
  "photographe",
  "videaste",
  "dj",
  "fleuriste",
  "lieu",
  "decoration",
  "wedding_planner",
  "patissier",
  "coiffure_maquillage",
  "animation",
  "transport",
  "papeterie",
  "officiant",
  "autre",
] as const;

export const createVendorSchema = z.object({
  name: z.string().min(1).max(255).trim(),
  category: z.enum(vendorCategories),
  contact: z.string().max(255).trim().optional(),
  email: z.string().email().max(255).optional().or(z.literal("")),
  phone: z.string().max(50).trim().optional(),
  notes: z.string().max(5000).optional(),
});

export const updateVendorSchema = z.object({
  name: z.string().min(1).max(255).trim().optional(),
  category: z.enum(vendorCategories).optional(),
  contact: z.string().max(255).trim().optional(),
  email: z.string().email().max(255).optional().or(z.literal("")),
  phone: z.string().max(50).trim().optional(),
  notes: z.string().max(5000).optional(),
});

// ── RSVP Form Config ─────────────────────────────────────────────────

export const saveRsvpFormConfigSchema = z.object({
  theme: z.string().max(50),
  coverImage: z.string().max(500_000).nullable(),
  title: z.string().max(500),
  subtitle: z.string().max(1000),
  questions: z.array(z.object({
    id: z.string().min(1).max(50),
    title: z.string().max(500),
    type: z.enum(["multiple_choice", "single_choice", "text"]),
    required: z.boolean(),
    options: z.array(z.string().max(500)).max(20).optional(),
    textFields: z.array(z.object({
      id: z.string().min(1).max(50),
      placeholder: z.string().max(500),
    })).max(20).optional(),
    isDefault: z.boolean().optional(),
  }).strip().refine((q) => {
    if (q.type === "text") return q.textFields && q.textFields.length >= 1;
    return q.options && q.options.length >= 2;
  }, { message: "Choice questions need ≥2 options, text questions need ≥1 field" })).max(50),
  coverImageHeight: z.number().min(80).max(400).optional(),
  coverImagePosition: z.enum(["top", "center", "bottom"]).optional(),
  allowPlusOne: z.boolean().optional(),
  allowChildren: z.boolean().optional(),
  individualResponse: z.boolean().optional(),
  password: z.string().max(100).nullable().optional(),
  titleFont: z.string().max(100).nullable().optional(),
  backgroundColor: z.string().max(50).nullable().optional(),
  textColor: z.string().max(50).nullable().optional(),
  accentColor: z.string().max(50).nullable().optional(),
  childrenAgeThreshold: z.number().int().min(1).max(25).optional(),
});

// ── Public RSVP Submission ───────────────────────────────────────────

export const submitRsvpSchema = z.object({
  weddingToken: z.string().min(1),
  password: z.string().max(100).optional(),
  responses: z.array(z.object({
    questionId: z.string().max(200),
    fieldId: z.string().max(200),
    value: z.string().max(5000),
  })).max(100),
  children: z.array(z.object({
    firstName: z.string().max(255),
    menuId: z.string().nullable(),
    age: z.string().max(3).nullable().optional(),
  })).max(20).optional(),
  plusOne: z.object({
    name: z.string().max(255),
  }).optional(),
  confirmedMatchToken: z.string().max(20).optional(),
  forceNewGuest: z.boolean().optional(),
});

// ── Wedding Site ─────────────────────────────────────────────────────

export const createWeddingSiteSchema = z.object({
  slug: z.string().min(1).max(100).trim().regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  isPublished: z.boolean().optional(),
  password: z.string().max(100).optional(),
  theme: z.string().max(50).optional(),
  titleFont: z.string().max(100).optional(),
  textFont: z.string().max(100).optional(),
  backgroundColor: z.string().max(20).optional(),
  textColor: z.string().max(20).optional(),
  accentColor: z.string().max(20).optional(),
  coverImage: z.string().max(500_000).optional(),
  siteStructure: z.unknown(),
});

export const updateWeddingSiteSchema = z.object({
  slug: z.string().min(1).max(100).trim().regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens").optional(),
  isPublished: z.boolean().optional(),
  password: z.string().max(100).nullable().optional(),
  theme: z.string().max(50).nullable().optional(),
  titleFont: z.string().max(100).nullable().optional(),
  textFont: z.string().max(100).nullable().optional(),
  backgroundColor: z.string().max(20).nullable().optional(),
  textColor: z.string().max(20).nullable().optional(),
  accentColor: z.string().max(20).nullable().optional(),
  coverImage: z.string().max(500_000).optional(),
  siteStructure: z.unknown().optional(),
});

// ── Menus ────────────────────────────────────────────────────────────

export const createMenuSchema = z.object({
  name: z.string().min(1).max(255).trim(),
});

// ── User Preferences ─────────────────────────────────────────────────

export const updateUserPreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  locale: z.string().max(10).optional(),
});

// ── Auth (authentik.ts) ──────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

export const authPasswordErrorMessage = "Password must be at least 10 characters and include at least 1 uppercase letter and 1 symbol";

export const authPasswordSchema = z.string()
  .min(10, authPasswordErrorMessage)
  .max(200, authPasswordErrorMessage)
  .regex(/[A-Z]/, authPasswordErrorMessage)
  .regex(/[^A-Za-z0-9\s]/, authPasswordErrorMessage);

export const registerSchema = z.object({
  email: z.string().email().max(254),
  password: authPasswordSchema,
  confirmPassword: z.string().min(1).max(200),
  acceptCgu: z.boolean().refine((value) => value, {
    message: "CGU must be accepted",
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
