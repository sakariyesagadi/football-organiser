import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";

// GET /api/matches — played matches, most recent first.
export async function GET() {
  const matches = await prisma.match.findMany({
    where: { playedAt: { not: null } },
    orderBy: { playedAt: "desc" },
    include: {
      gameWeek: true,
      teams: { include: { player: true } },
    },
  });
  return NextResponse.json(matches);
}

// POST /api/matches — record the result of a game.
// body: { gameWeekId, teamAScore, teamBScore, playedAt? }
export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { gameWeekId, teamAScore, teamBScore, playedAt } = await request.json();

  if (!gameWeekId) {
    return NextResponse.json({ error: "gameWeekId is required" }, { status: 400 });
  }

  const a = Number(teamAScore);
  const b = Number(teamBScore);
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) {
    return NextResponse.json(
      { error: "teamAScore and teamBScore must be non-negative integers" },
      { status: 400 }
    );
  }

  const match = await prisma.match.upsert({
    where: { gameWeekId },
    update: {
      teamAScore: a,
      teamBScore: b,
      playedAt: playedAt ? new Date(playedAt) : new Date(),
    },
    create: {
      gameWeekId,
      teamAScore: a,
      teamBScore: b,
      playedAt: playedAt ? new Date(playedAt) : new Date(),
    },
    include: { teams: { include: { player: true } } },
  });

  return NextResponse.json(match);
}
