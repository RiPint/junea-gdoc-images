import { getDatabase, sql } from "@junea/database";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const db = getDatabase();
    // Test database connection
    await db.execute(sql`SELECT 1 as test`);

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "disconnected",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
