interface Player {
  id: string;
  name: string;
  rating: number;
}

interface Teams {
  teamA: Player[];
  teamB: Player[];
  ratingDiff: number;
}

export function balanceTeams(players: Player[]): Teams {
  const sorted = [...players].sort((a, b) => b.rating - a.rating);
  const teamA: Player[] = [];
  const teamB: Player[] = [];
  let sumA = 0;
  let sumB = 0;

  for (const player of sorted) {
    if (sumA <= sumB) {
      teamA.push(player);
      sumA += player.rating;
    } else {
      teamB.push(player);
      sumB += player.rating;
    }
  }

  return {
    teamA,
    teamB,
    ratingDiff: Math.abs(sumA - sumB),
  };
}
