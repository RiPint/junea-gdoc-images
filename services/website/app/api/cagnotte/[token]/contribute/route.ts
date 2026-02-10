import { NextResponse } from "next/server";
import {
  getDatabase,
  decodeId,
  encodeId,
  findPotByWedding,
  findPotItemsByPot,
  createContribution,
  updateContributionStatus,
  updateContributionTransactionId,
} from "@junea/database";
import { initiateCashIn } from "@/lib/wha/wha-service";
import { calculateFeesIncluded } from "@/lib/wha/commission";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const weddingId = decodeId(token);

  if (weddingId === null) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const body = await request.json();
  const { contributorName, contributorEmail, amount, message, potItemId } = body;

  // Validate required fields
  if (!contributorName || !contributorEmail || !amount) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  // Validate amount: positive, finite, min 1 EUR, max 50000 EUR
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount < 1 ||
    amount > 50000
  ) {
    return NextResponse.json(
      { error: "Invalid amount" },
      { status: 400 }
    );
  }
  const sanitizedAmount = Math.round(amount * 100) / 100;

  // Validate string lengths
  if (
    typeof contributorName !== "string" || contributorName.length > 100 ||
    typeof contributorEmail !== "string" || contributorEmail.length > 254 ||
    (message && (typeof message !== "string" || message.length > 2000))
  ) {
    return NextResponse.json(
      { error: "Invalid input" },
      { status: 400 }
    );
  }

  const db = getDatabase();
  const pot = await findPotByWedding(db, weddingId);

  if (!pot || !pot.isPublished || !pot.whaWalletId) {
    return NextResponse.json({ error: "Pot not available" }, { status: 404 });
  }

  // Verify potItemId belongs to this pot if provided
  let decodedPotItemId: number | null = null;
  if (potItemId) {
    decodedPotItemId = decodeId(potItemId);
    if (decodedPotItemId === null) {
      return NextResponse.json({ error: "Invalid item" }, { status: 400 });
    }
    const potItems = await findPotItemsByPot(db, pot.id);
    const itemBelongsToPot = potItems.some((item) => item.id === decodedPotItemId);
    if (!itemBelongsToPot) {
      return NextResponse.json({ error: "Invalid item" }, { status: 400 });
    }
  }

  const fees = calculateFeesIncluded(sanitizedAmount);

  // Ensure net amount is positive after fees
  if (fees.netAmount <= 0) {
    return NextResponse.json(
      { error: "Amount too small to cover fees" },
      { status: 400 }
    );
  }

  const contribution = await createContribution(db, {
    potId: pot.id,
    potItemId: decodedPotItemId,
    contributorName: contributorName.slice(0, 100),
    contributorEmail: contributorEmail.slice(0, 254),
    amount: sanitizedAmount,
    message: message ? message.slice(0, 2000) : null,
    paymentStatus: "pending",
  });

  try {
    const baseUrl = new URL(request.url).origin;
    const cashIn = await initiateCashIn({
      walletId: pot.whaWalletId,
      amount: fees.netAmount,
      returnUrl: `${baseUrl}/api/cagnotte/callback?contributionId=${encodeId(contribution.id)}&token=${token}`,
      feeAmount: fees.totalFees,
      metadata: {
        contributionId: encodeId(contribution.id),
        potId: encodeId(pot.id),
      },
    });

    await updateContributionStatus(db, contribution.id, "processing");

    await updateContributionTransactionId(db, contribution.id, cashIn.transactionId);

    return NextResponse.json({ paymentPageUrl: cashIn.paymentPageUrl });
  } catch (error) {
    console.error("Failed to initiate payment:", error instanceof Error ? error.message : "Unknown error");
    await updateContributionStatus(db, contribution.id, "failed");
    return NextResponse.json(
      { error: "Payment initiation failed" },
      { status: 500 }
    );
  }
}
