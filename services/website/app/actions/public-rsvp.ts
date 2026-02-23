"use server";

import {
  getDatabase,
  decodeId,
  findWeddingById,
  findGuestByEmailAndWedding,
  findGuestById,
  createGuest,
  updateGuest,
  createRsvpHistory,
  createRsvpResponses,
  softDeleteRsvpResponsesByGuest,
  softDeleteChildGuests,
  findRsvpFormConfigByWeddingId,
} from "@junea/database";
import { areNamesSimilar } from "@junea/utils";
import { submitRsvpSchema } from "@/lib/validation";

const DEFAULT_QUESTION_IDS = {
  COORDINATES: "default-coordinates",
  ATTENDANCE: "default-attendance",
} as const;

const DEFAULT_FIELD_IDS = {
  PRENOM: "default-field-prenom",
  NOM: "default-field-nom",
  EMAIL: "default-field-email",
  TELEPHONE: "default-field-telephone",
  ADDRESS: "default-field-address",
  ATTENDANCE: "default-field-attendance",
} as const;

type RsvpSubmissionInput = {
  weddingToken: string;
  password?: string;
  responses: Array<{
    questionId: string;
    fieldId: string;
    value: string;
  }>;
  children?: Array<{
    firstName: string;
    menuId: string | null;
    age?: string | null;
  }>;
  plusOne?: {
    name: string;
  };
  confirmedMatchToken?: string;
  forceNewGuest?: boolean;
};

type RsvpSubmissionResult = {
  success: boolean;
  error?: string;
  isNewGuest?: boolean;
};

export async function validateRsvpPassword(
  weddingToken: string,
  password: string
): Promise<{ valid: boolean }> {
  const weddingId = decodeId(weddingToken);
  if (weddingId === null) {
    return { valid: false };
  }

  const db = getDatabase();
  const rsvpConfig = await findRsvpFormConfigByWeddingId(db, weddingId);

  if (!rsvpConfig?.password) {
    return { valid: true };
  }

  return { valid: password === rsvpConfig.password };
}

export async function submitPublicRsvp(
  input: RsvpSubmissionInput
): Promise<RsvpSubmissionResult> {
  const parsed = submitRsvpSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Données invalides" };
  }
  const data = parsed.data;

  const { weddingToken, password, responses, children = [], plusOne, confirmedMatchToken, forceNewGuest } = data;

  const weddingId = decodeId(weddingToken);
  if (weddingId === null) {
    return { success: false, error: "Lien invalide" };
  }

  const db = getDatabase();

  const wedding = await findWeddingById(db, weddingId);
  if (!wedding) {
    return { success: false, error: "Mariage introuvable" };
  }

  // Server-side password validation
  const rsvpConfig = await findRsvpFormConfigByWeddingId(db, weddingId);
  if (rsvpConfig?.password) {
    if (!password || password !== rsvpConfig.password) {
      return { success: false, error: "Mot de passe incorrect" };
    }
  }

  function getFieldValue(fieldId: string): string | undefined {
    return responses.find((r) => r.fieldId === fieldId)?.value;
  }

  const firstName = getFieldValue(DEFAULT_FIELD_IDS.PRENOM);
  const lastName = getFieldValue(DEFAULT_FIELD_IDS.NOM);
  const email = getFieldValue(DEFAULT_FIELD_IDS.EMAIL);
  const telephone = getFieldValue(DEFAULT_FIELD_IDS.TELEPHONE);
  const address = getFieldValue(DEFAULT_FIELD_IDS.ADDRESS);
  const attendanceValue = getFieldValue(DEFAULT_FIELD_IDS.ATTENDANCE);

  if (!firstName?.trim() || !lastName?.trim() || !email?.trim()) {
    return { success: false, error: "Veuillez remplir tous les champs obligatoires" };
  }

  if (!attendanceValue) {
    return { success: false, error: "Veuillez indiquer si vous venez" };
  }

  const attendanceStatus =
    attendanceValue === "Oui, avec plaisir" ? "rsvp_accepted" : "rsvp_declined";

  let guestId: number;
  let isNewGuest = false;

  if (confirmedMatchToken) {
    // User confirmed "yes that's me" — update existing record
    const matchId = decodeId(confirmedMatchToken);
    if (matchId === null) {
      return { success: false, error: "Lien invalide" };
    }
    const matchedGuest = await findGuestById(db, matchId);
    if (!matchedGuest || matchedGuest.weddingId !== weddingId) {
      return { success: false, error: "Invité introuvable" };
    }

    // Server-side re-verify: submitter must actually match the guest (email or name)
    const submittedName = `${firstName.trim()} ${lastName.trim()}`;
    const emailMatch = matchedGuest.contact && matchedGuest.contact.toLowerCase() === email.trim().toLowerCase();
    const nameMatch = matchedGuest.name && areNamesSimilar(matchedGuest.name, submittedName);
    if (!emailMatch && !nameMatch) {
      return { success: false, error: "Invité introuvable" };
    }

    const updated = await updateGuest(db, matchedGuest.id, {
      name: submittedName,
      contact: email.trim(),
      telephone: telephone?.trim() || null,
      address: address?.trim() || null,
      attendanceStatus,
      plusOneName: plusOne?.name?.trim() || null,
    });
    guestId = updated.id;
    await softDeleteRsvpResponsesByGuest(db, guestId);
    await softDeleteChildGuests(db, guestId);
  } else if (forceNewGuest) {
    // User said "not me" — create new guest, skip lookup
    const newGuest = await createGuest(db, {
      name: `${firstName.trim()} ${lastName.trim()}`,
      contact: email.trim(),
      telephone: telephone?.trim() || null,
      address: address?.trim() || null,
      weddingId,
      attendanceStatus,
      plusOneName: plusOne?.name?.trim() || null,
    });
    guestId = newGuest.id;
    isNewGuest = true;
  } else {
    // Default: email-based lookup for backward compat
    const existingGuest = await findGuestByEmailAndWedding(db, email.trim(), weddingId);

    if (existingGuest) {
      const updated = await updateGuest(db, existingGuest.id, {
        name: `${firstName.trim()} ${lastName.trim()}`,
        contact: email.trim(),
        telephone: telephone?.trim() || null,
        address: address?.trim() || null,
        attendanceStatus,
        plusOneName: plusOne?.name?.trim() || null,
      });
      guestId = updated.id;
      await softDeleteRsvpResponsesByGuest(db, guestId);
      await softDeleteChildGuests(db, guestId);
    } else {
      const newGuest = await createGuest(db, {
        name: `${firstName.trim()} ${lastName.trim()}`,
        contact: email.trim(),
        telephone: telephone?.trim() || null,
        address: address?.trim() || null,
        weddingId,
        attendanceStatus,
        plusOneName: plusOne?.name?.trim() || null,
      });
      guestId = newGuest.id;
      isNewGuest = true;
    }
  }

  // Handle children - create them as child guests linked to the parent
  if (children.length > 0 && attendanceStatus === "rsvp_accepted") {
    for (const child of children) {
      if (child.firstName.trim()) {
        // Decode menuId if provided (it comes encoded from frontend)
        const menuId = child.menuId ? decodeId(child.menuId) : null;

        const childAge = child.age ? parseInt(child.age, 10) : null;

        await createGuest(db, {
          name: child.firstName.trim(),
          weddingId,
          attendanceStatus: "rsvp_accepted",
          parentGuestId: guestId,
          isChild: true,
          menuId,
          age: childAge !== null && !isNaN(childAge) ? childAge : null,
        });
      }
    }
  }

  const customResponses = responses.filter(
    (r) =>
      r.questionId !== DEFAULT_QUESTION_IDS.COORDINATES &&
      r.questionId !== DEFAULT_QUESTION_IDS.ATTENDANCE
  );

  if (customResponses.length > 0) {
    await createRsvpResponses(
      db,
      customResponses.map((r) => ({
        guestId,
        weddingId,
        questionId: r.questionId,
        fieldId: r.fieldId,
        value: r.value,
      }))
    );
  }

  await createRsvpHistory(db, {
    guestId,
    weddingId,
    eventType: attendanceStatus,
  });

  return { success: true, isNewGuest };
}
