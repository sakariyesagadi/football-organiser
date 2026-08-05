import { prisma } from "@/lib/db";

export interface PlayerStats {
  playerId: string;
  name: string;
  rating: number;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number; // 0-100
  currentStreak: number; // positive => win streak, negative => loss streak
  longestWinStreak: number;
  form: ("W" | "L" | "D")[]; // most recent last, up to 5
}

type PlayedMatch = {
  team: string;
  playedAt: Date | null;
  teamAScore: number | null;
  teamBScore: number | null;
};

/** Reduces a chronological list of results into wins/losses/draws + streaks. */
export function summariseResults(results: ("W" | "L" | "D")[]) {
  let wins = 0;
  let losses = 0;
  let draws = 0;
  let longestWinStreak = 0;
  let runningWin = 0;

  for (const r of results) {
    if (r === "W") {
      wins++;
      runningWin++;
      longestWinStreak = Math.max(longestWinStreak, runningWin);
    } else if (r === "L") {
      losses++;
      runningWin = 0;
    } else {
      draws++;
      runningWin = 0;
    }
  }

  // Current streak: walk backwards over consecutive identical W/L results.
  let currentStreak = 0;
  for (let i = results.length - 1; i >= 0; i--) {
    const r = results[i];
    if (r === "D") break;
    if (currentStreak === 0) {
      currentStreak = r === "W" ? 1 : -1;
    } else if ((currentStreak > 0 && r === "W") || (currentStreak < 0 && r === "L")) {
      currentStreak += r === "W" ? 1 : -1;
    } else {
      break;
    }
  }

  const played = wins + losses + draws;
  const winRate = played === 0 ? 0 : Math.round((wins / played) * 100);

  return { wins, losses, draws, played, winRate, currentStreak, longestWinStreak };
}

function resultFor(m: PlayedMatch): "W" | "L" | "D" | null {
  if (m.teamAScore === null || m.teamBScore === null) return null;
  if (m.teamAScore === m.teamBScore) return "D";
  const teamAWon = m.teamAScore > m.teamBScore;
  const playerOnA = m.team === "A";
  return teamAWon === playerOnA ? "W" : "L";
}

export async function getPlayerStats(playerId: string): Promise<PlayerStats | null> {
  const player = await prisma.player.findUnique({
    where: { id: playerId },
    include: {
      teamSlots: {
        include: { match: true },
      },
    },
  });
  if (!player) return null;

  const playedMatches: PlayedMatch[] = player.teamSlots
    .filter((s) => s.match.playedAt !== null)
    .map((s) => ({
      team: s.team,
      playedAt: s.match.playedAt,
      teamAScore: s.match.teamAScore,
      teamBScore: s.match.teamBScore,
    }))
    .sort((a, b) => (a.playedAt?.getTime() ?? 0) - (b.playedAt?.getTime() ?? 0));

  const results = playedMatches
    .map(resultFor)
    .filter((r): r is "W" | "L" | "D" => r !== null);

  const summary = summariseResults(results);

  return {
    playerId: player.id,
    name: player.name,
    rating: player.rating,
    ...summary,
    form: results.slice(-5),
  };
}

/** Stats for every player, sorted by win rate then games played. */
export async function getAllPlayerStats(): Promise<PlayerStats[]> {
  const players = await prisma.player.findMany({ select: { id: true } });
  const stats = await Promise.all(players.map((p) => getPlayerStats(p.id)));
  return stats
    .filter((s): s is PlayerStats => s !== null)
    .sort((a, b) => b.winRate - a.winRate || b.played - a.played);
}
