"use server";

import {
  getDatabase,
  decodeId,
  encodeId,
  findGuestsByWeddingForDuplicateCheck,
} from "@junea/database";
import { normalizeName } from "@junea/utils";
import { z } from "zod";

const checkDuplicateSchema = z.object({
  weddingToken: z.string().min(1).max(20),
  firstName: z.string().min(1).max(255),
  lastName: z.string().min(1).max(255),
});

type DuplicateMatch = {
  matchToken: string;
  name: string;
  email: string | null;
};

type DuplicateCheckResult = {
  hasPotentialDuplicate: boolean;
  match?: DuplicateMatch;
};

export async function checkRsvpDuplicate(
  input: z.input<typeof checkDuplicateSchema>,
): Promise<DuplicateCheckResult> {
  const parsed = checkDuplicateSchema.safeParse(input);
  if (!parsed.success) {
    return { hasPotentialDuplicate: false };
  }

  const { weddingToken, firstName, lastName } = parsed.data;

  const weddingId = decodeId(weddingToken);
  if (weddingId === null) {
    return { hasPotentialDuplicate: false };
  }

  const db = getDatabase();
  const guests = await findGuestsByWeddingForDuplicateCheck(db, weddingId);

  const normalizedFullName = normalizeName(`${firstName.trim()} ${lastName.trim()}`);

  for (const guest of guests) {
    if (guest.name && normalizeName(guest.name) === normalizedFullName) {
      return {
        hasPotentialDuplicate: true,
        match: {
          matchToken: encodeId(guest.id),
          name: guest.name,
          email: guest.contact ?? null,
        },
      };
    }
  }

  return { hasPotentialDuplicate: false };
}
