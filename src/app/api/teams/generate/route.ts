import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { balanceTeams } from "@/lib/team-balancer";
import { requireSession } from "@/lib/api-auth";

export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { gameWeekId } = await request.json();

  const confirmed = await prisma.availability.findMany({
    where: { gameWeekId, status: "in" },
    include: { player: true },
  });

  if (confirmed.length < 2) {
    return NextResponse.json(
      { error: "Need at least 2 players" },
      { status: 400 }
    );
  }

  const players = confirmed.map((a) => a.player);
  const { teamA, teamB } = balanceTeams(players);

  const match = await prisma.match.upsert({
    where: { gameWeekId },
    update: {},
    create: { gameWeekId },
  });

  await prisma.teamSlot.deleteMany({ where: { matchId: match.id } });

  const slots = [
    ...teamA.map((p) => ({ matchId: match.id, playerId: p.id, team: "A" })),
    ...teamB.map((p) => ({ matchId: match.id, playerId: p.id, team: "B" })),
  ];

  await prisma.teamSlot.createMany({ data: slots });

  return NextResponse.json({ teamA, teamB });
}
