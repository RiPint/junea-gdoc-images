import { NextResponse } from "next/server";
import { getDatabase, findAllLegalPages } from "@junea/database";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();
  const pages = await findAllLegalPages(db);

  const sanitized = pages.map(({ id: _, ...rest }) => rest);
  return NextResponse.json(sanitized);
}
