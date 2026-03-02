import { auth } from "@/lib/auth";
import { getDatabase, findWeddingsByOrganizer } from "@junea/database";

export async function getWeddingId(): Promise<number | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length === 0) {
    return null;
  }

  return weddings[0].id;
}

export async function getOrCreateWeddingId(): Promise<number | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);

  if (weddings.length > 0) {
    return weddings[0].id;
  }

  // Auto-create a wedding for the user
  const { createWedding } = await import("@junea/database");
  const wedding = await createWedding(db, {
    name: `Mariage de ${session.user.name || "Mon mariage"}`,
    organizerId: session.user.id,
  });

  return wedding.id;
}
