import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, EmptyState } from "@/components/ui";

export const metadata = { title: "Match history — Football Organiser" };

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function HistoryPage() {
  const matches = await prisma.match.findMany({
    where: { playedAt: { not: null } },
    orderBy: { playedAt: "desc" },
    include: {
      gameWeek: true,
      teams: { include: { player: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Match history</h1>
        <p className="text-sm text-gray-500">Every game we&apos;ve played.</p>
      </div>

      {matches.length === 0 ? (
        <EmptyState>No matches recorded yet.</EmptyState>
      ) : (
        <div className="space-y-4">
          {matches.map((m) => {
            const a = m.teamAScore ?? 0;
            const b = m.teamBScore ?? 0;
            const aWon = a > b;
            const bWon = b > a;
            const teamA = m.teams.filter((t) => t.team === "A");
            const teamB = m.teams.filter((t) => t.team === "B");

            return (
              <Card key={m.id}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    {m.playedAt && formatDate(m.playedAt)}
                    {m.gameWeek.location && ` · ${m.gameWeek.location}`}
                  </span>
                  <span className="text-lg font-bold tabular-nums">
                    {a} – {b}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <TeamColumn
                    label="Team A"
                    won={aWon}
                    slots={teamA}
                  />
                  <TeamColumn
                    label="Team B"
                    won={bWon}
                    slots={teamB}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TeamColumn({
  label,
  won,
  slots,
}: {
  label: string;
  won: boolean;
  slots: { player: { id: string; name: string } }[];
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <h3 className="text-sm font-semibold">{label}</h3>
        {won && (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
            won
          </span>
        )}
      </div>
      <ul className="space-y-1 text-sm text-gray-700">
        {slots.map((s) => (
          <li key={s.player.id}>
            <Link href={`/players/${s.player.id}`} className="hover:text-green-700">
              {s.player.name}
            </Link>
          </li>
        ))}
        {slots.length === 0 && <li className="text-gray-400">—</li>}
      </ul>
    </div>
  );
}
