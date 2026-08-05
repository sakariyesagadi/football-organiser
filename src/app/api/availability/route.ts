import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const { gameWeekId, playerId, status } = await request.json();

  const availability = await prisma.availability.upsert({
    where: {
      playerId_gameWeekId: { playerId, gameWeekId },
    },
    update: { status },
    create: { playerId, gameWeekId, status },
  });

  return NextResponse.json(availability);
}
