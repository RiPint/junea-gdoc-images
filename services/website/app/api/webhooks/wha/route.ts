import { NextResponse } from "next/server";
import { getDatabase, updateContributionStatus } from "@junea/database";
import { verifyWebhookSignature } from "@/lib/wha/wha-client";

// Only allow valid state transitions to prevent replay attacks
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending: ["processing", "completed", "failed"],
  processing: ["completed", "failed"],
  completed: ["refunded"],
  failed: [],
  refunded: [],
};

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-signature");

  // Reject missing or empty signatures
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  if (!verifyWebhookSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(body);
  const { transactionId, status } = event;

  if (!transactionId) {
    return NextResponse.json({ error: "Missing transactionId" }, { status: 400 });
  }

  const db = getDatabase();

  const contribution = await db.query.potContributions.findFirst({
    where: (c, { eq }) => eq(c.whaTransactionId, transactionId),
  });

  if (!contribution) {
    return NextResponse.json({ ok: true });
  }

  const statusMap: Record<string, string> = {
    CONFIRMED: "completed",
    FAILED: "failed",
    REFUNDED: "refunded",
    AUTHORIZED: "processing",
    INITIATED: "processing",
  };

  const mappedStatus = statusMap[status];
  if (!mappedStatus) {
    return NextResponse.json({ ok: true });
  }

  // Enforce state machine — reject invalid transitions
  const allowed = ALLOWED_TRANSITIONS[contribution.paymentStatus];
  if (!allowed || !allowed.includes(mappedStatus)) {
    return NextResponse.json({ ok: true });
  }

  const paidAt = status === "CONFIRMED" ? new Date() : undefined;
  await updateContributionStatus(db, contribution.id, mappedStatus, paidAt);

  return NextResponse.json({ ok: true });
}
