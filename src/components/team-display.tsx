interface Player {
  id: string;
  name: string;
}

interface TeamSlot {
  team: string;
  player: Player;
}

interface Match {
  id: string;
  teamAScore: number | null;
  teamBScore: number | null;
  teams: TeamSlot[];
}

export function TeamDisplay({ match }: { match: Match }) {
  const teamA = match.teams.filter((t) => t.team === "A").map((t) => t.player);
  const teamB = match.teams.filter((t) => t.team === "B").map((t) => t.player);

  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <h3 className="font-medium text-sm mb-2">
          Team A{" "}
          {match.teamAScore !== null && (
            <span className="text-lg">{match.teamAScore}</span>
          )}
        </h3>
        <ul className="text-sm space-y-1">
          {teamA.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="font-medium text-sm mb-2">
          Team B{" "}
          {match.teamBScore !== null && (
            <span className="text-lg">{match.teamBScore}</span>
          )}
        </h3>
        <ul className="text-sm space-y-1">
          {teamB.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
