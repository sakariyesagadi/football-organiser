import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";

export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { gameWeekId, playerId, status } = await request.json();

  if (!gameWeekId || !playerId || !["in", "out", "maybe"].includes(status)) {
    return NextResponse.json(
      { error: "gameWeekId, playerId and a valid status are required" },
      { status: 400 }
    );
  }

  const availability = await prisma.availability.upsert({
    where: {
      playerId_gameWeekId: { playerId, gameWeekId },
    },
    update: { status },
    create: { playerId, gameWeekId, status },
  });

  return NextResponse.json(availability);
}
