import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { getLedger } from "@/lib/subs";

// GET /api/subs — full ledger with a computed balance per player.
export async function GET() {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const ledger = await getLedger();
  return NextResponse.json(ledger);
}

// POST /api/subs — record a charge or a payment for a player.
// body: { playerId, type: "charge" | "payment", amount, note? }
export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { playerId, type, amount, note } = await request.json();

  if (!playerId || (type !== "charge" && type !== "payment")) {
    return NextResponse.json(
      { error: "playerId and a valid type ('charge' | 'payment') are required" },
      { status: 400 }
    );
  }

  const parsed = Number(amount);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return NextResponse.json(
      { error: "amount must be a positive number" },
      { status: 400 }
    );
  }

  const entry = await prisma.ledgerEntry.create({
    data: { playerId, type, amount: parsed, note: note || null },
  });

  return NextResponse.json(entry, { status: 201 });
}
