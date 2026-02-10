import { auth } from "@/lib/auth";
import {
  getDatabase,
  findWeddingsByOrganizer,
  findPotByWedding,
  findContributionsByPot,
  getContributionStats,
  transformContributionForResponse,
} from "@junea/database";
import type { CagnotteSectionProps } from "./cagnotte-section";

export async function fetchCagnotteData(): Promise<CagnotteSectionProps> {
  const session = await auth();
  if (!session?.user?.id) return { stats: null, contributions: [] };

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);
  if (weddings.length === 0) return { stats: null, contributions: [] };

  const weddingId = weddings[0].id;
  const pot = await findPotByWedding(db, weddingId);
  if (!pot) return { stats: null, contributions: [] };

  const [rawStats, rawContributions] = await Promise.all([
    getContributionStats(db, pot.id),
    findContributionsByPot(db, pot.id),
  ]);

  return {
    stats: {
      totalAmount: rawStats.totalAmount,
      count: rawStats.count,
      percentOfGoal: pot.goal > 0 ? Math.round((rawStats.totalAmount / pot.goal) * 100) : 0,
    },
    contributions: rawContributions.map(transformContributionForResponse),
  };
}
