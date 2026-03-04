import { NextResponse } from "next/server";
import {
  getDatabase,
  decodeId,
  findPotByWeddingFull,
  getContributionStats,
  encodeId,
} from "@junea/database";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const weddingId = decodeId(token);

  if (weddingId === null) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const db = getDatabase();
  const pot = await findPotByWeddingFull(db, weddingId);

  if (!pot || !pot.isPublished) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const stats = await getContributionStats(db, pot.id);

  return NextResponse.json({
    title: pot.title,
    description: pot.description,
    objective: pot.objective,
    goal: pot.goal,
    mode: pot.mode,
    theme: pot.theme,
    coverImage: pot.coverImage,
    titleFont: pot.titleFont ?? null,
    backgroundColor: pot.backgroundColor ?? null,
    textColor: pot.textColor ?? null,
    accentColor: pot.accentColor ?? null,
    totalCollected: stats.totalAmount,
    contributionsCount: stats.count,
    items: pot.items?.map((item) => ({
      id: encodeId(item.id),
      title: item.title,
      description: item.description,
      targetAmount: item.targetAmount,
      imageUrl: item.imageUrl,
    })),
  });
}
