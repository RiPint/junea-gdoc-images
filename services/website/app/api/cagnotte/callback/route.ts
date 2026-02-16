import { NextResponse } from "next/server";
import {
  getDatabase,
  decodeId,
  updateContributionStatus,
} from "@junea/database";
import { confirmCashIn } from "@/lib/wha/wha-service";

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  processing: ["completed", "failed"],
  pending: ["completed", "failed"],
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const encodedContributionId = searchParams.get("contributionId");
  const token = searchParams.get("token");
  const transactionId = searchParams.get("trx_id");

  // Validate token format
  const decodedToken = token ? decodeId(token) : null;
  if (!decodedToken || !encodedContributionId) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Decode the contribution ID (encoded with Sqids)
  const contributionId = decodeId(encodedContributionId);
  if (contributionId === null) {
    return NextResponse.redirect(new URL(`/c/${token}/erreur`, request.url));
  }

  const db = getDatabase();

  // Look up the contribution and verify it belongs to this pot
  const contribution = await db.query.potContributions.findFirst({
    where: (c, { eq }) => eq(c.id, contributionId),
  });

  if (!contribution) {
    return NextResponse.redirect(new URL(`/c/${token}/erreur`, request.url));
  }

  // Check if contribution is in a state that allows transition
  const currentStatus = contribution.paymentStatus;
  const allowedNext = ALLOWED_TRANSITIONS[currentStatus];
  if (!allowedNext) {
    // Already completed/failed/refunded — just redirect based on current state
    if (currentStatus === "completed") {
      return NextResponse.redirect(new URL(`/c/${token}/merci`, request.url));
    }
    return NextResponse.redirect(new URL(`/c/${token}/erreur`, request.url));
  }

  // Must have a transactionId to verify payment
  if (!transactionId) {
    return NextResponse.redirect(new URL(`/c/${token}/erreur`, request.url));
  }

  try {
    // Verify the transaction with W-HA
    const transaction = await confirmCashIn(transactionId);

    if ((transaction.status === "CONFIRMED" || transaction.status === "AUTHORIZED") && allowedNext.includes("completed")) {
      await updateContributionStatus(db, contributionId, "completed", new Date());
      return NextResponse.redirect(new URL(`/c/${token}/merci`, request.url));
    }

    if (transaction.status === "FAILED" && allowedNext.includes("failed")) {
      await updateContributionStatus(db, contributionId, "failed");
      return NextResponse.redirect(new URL(`/c/${token}/erreur`, request.url));
    }

    // Transaction still processing — redirect to a waiting state
    return NextResponse.redirect(new URL(`/c/${token}/merci`, request.url));
  } catch (error) {
    console.error("Payment callback error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.redirect(new URL(`/c/${token}/erreur`, request.url));
  }
}
