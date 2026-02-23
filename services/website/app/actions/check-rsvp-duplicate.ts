"use server";

import {
  getDatabase,
  decodeId,
  encodeId,
  findGuestsByWeddingForDuplicateCheck,
} from "@junea/database";
import { areNamesSimilar } from "@junea/utils";
import { z } from "zod";

const checkDuplicateSchema = z.object({
  weddingToken: z.string().min(1).max(20),
  firstName: z.string().min(1).max(255),
  lastName: z.string().min(1).max(255),
  email: z.string().email().max(255).or(z.literal("")),
});

type DuplicateMatch = {
  matchToken: string;
  maskedName: string;
  maskedEmail: string | null;
  matchType: "email" | "name";
};

type DuplicateCheckResult = {
  hasPotentialDuplicate: boolean;
  match?: DuplicateMatch;
};

function maskEmail(email: string): string {
  const atIndex = email.indexOf("@");
  if (atIndex < 1) return "***";
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  if (!domain) return "***";
  return `${local[0]}***@${domain}`;
}

function maskName(name: string): string {
  const masked = name
    .split(" ")
    .map((part) => (part.length > 0 ? `${part[0]}***` : ""))
    .filter(Boolean)
    .join(" ");
  return masked || "***";
}

export async function checkRsvpDuplicate(
  input: z.input<typeof checkDuplicateSchema>,
): Promise<DuplicateCheckResult> {
  const parsed = checkDuplicateSchema.safeParse(input);
  if (!parsed.success) {
    return { hasPotentialDuplicate: false };
  }

  const { weddingToken, firstName, lastName, email } = parsed.data;

  const weddingId = decodeId(weddingToken);
  if (weddingId === null) {
    return { hasPotentialDuplicate: false };
  }

  const db = getDatabase();
  const guests = await findGuestsByWeddingForDuplicateCheck(db, weddingId);

  const normalizedEmail = email.trim().toLowerCase();
  const fullName = `${firstName.trim()} ${lastName.trim()}`;

  // Priority 1: exact email match (case-insensitive)
  if (normalizedEmail) {
    for (const guest of guests) {
      if (guest.contact && guest.contact.toLowerCase() === normalizedEmail) {
        return {
          hasPotentialDuplicate: true,
          match: {
            matchToken: encodeId(guest.id),
            maskedName: maskName(guest.name),
            maskedEmail: maskEmail(guest.contact),
            matchType: "email",
          },
        };
      }
    }
  }

  // Priority 2: fuzzy name match
  for (const guest of guests) {
    if (guest.name && areNamesSimilar(guest.name, fullName)) {
      return {
        hasPotentialDuplicate: true,
        match: {
          matchToken: encodeId(guest.id),
          maskedName: maskName(guest.name),
          maskedEmail: guest.contact ? maskEmail(guest.contact) : null,
          matchType: "name",
        },
      };
    }
  }

  return { hasPotentialDuplicate: false };
}
