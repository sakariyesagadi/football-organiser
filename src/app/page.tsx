import Link from "next/link";
import { prisma } from "@/lib/db";
import { getLedger, debtors } from "@/lib/subs";
import { AvailabilityForm } from "@/components/availability-form";
import { TeamDisplay } from "@/components/team-display";
import { RecordResult } from "@/components/record-result";
import { GenerateTeams } from "@/components/generate-teams";
import { Card, SectionHeading, EmptyState, BalancePill } from "@/components/ui";

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}

export default async function Home() {
  const now = new Date();

  const [upcoming, players, recentMatches, ledger] = await Promise.all([
    prisma.gameWeek.findFirst({
      where: { date: { gte: now } },
      orderBy: { date: "asc" },
      include: {
        availability: { include: { player: true } },
        match: { include: { teams: { include: { player: true } } } },
      },
    }),
    prisma.player.findMany({ orderBy: { name: "asc" } }),
    prisma.match.findMany({
      where: { playedAt: { not: null } },
      orderBy: { playedAt: "desc" },
      take: 3,
      include: { gameWeek: true },
    }),
    getLedger(),
  ]);

  // Fall back to the latest game week if none are in the future.
  const currentWeek =
    upcoming ??
    (await prisma.gameWeek.findFirst({
      orderBy: { date: "desc" },
      include: {
        availability: { include: { player: true } },
        match: { include: { teams: { include: { player: true } } } },
      },
    }));

  const owing = debtors(ledger);
  const totalOwed = owing.reduce((sum, p) => sum + Math.abs(p.balance), 0);

  const confirmed =
    currentWeek?.availability.filter((a) => a.status === "in").map((a) => a.player) ??
    [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-gray-500">Your weekly 5-a-side at a glance.</p>
      </div>

      {/* Upcoming game */}
      <section>
        <SectionHeading title="Next game" />
        {currentWeek ? (
          <Card>
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-lg font-semibold">{formatDate(currentWeek.date)}</p>
                {currentWeek.location && (
                  <p className="text-sm text-gray-500">{currentWeek.location}</p>
                )}
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                {confirmed.length}/{currentWeek.maxPlayers} confirmed
              </span>
            </div>

            <div className="mt-5 border-t border-gray-100 pt-5">
              <SectionHeading title="Who's in?" />
              <AvailabilityForm
                gameWeekId={currentWeek.id}
                players={players}
                existing={currentWeek.availability}
              />
              <GenerateTeams
                gameWeekId={currentWeek.id}
                confirmedCount={confirmed.length}
                hasTeams={Boolean(
                  currentWeek.match && currentWeek.match.teams.length > 0
                )}
              />
            </div>

            {currentWeek.match && currentWeek.match.teams.length > 0 && (
              <div className="mt-5 border-t border-gray-100 pt-5">
                <SectionHeading title="Teams" />
                <TeamDisplay match={currentWeek.match} />
                <RecordResult
                  gameWeekId={currentWeek.id}
                  teamAScore={currentWeek.match.teamAScore}
                  teamBScore={currentWeek.match.teamBScore}
                />
              </div>
            )}
          </Card>
        ) : (
          <EmptyState>No game scheduled yet.</EmptyState>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent results */}
        <section>
          <SectionHeading title="Recent results" action={{ href: "/history", label: "All" }} />
          {recentMatches.length > 0 ? (
            <Card className="space-y-3">
              {recentMatches.map((m) => {
                const a = m.teamAScore ?? 0;
                const b = m.teamBScore ?? 0;
                const label = a === b ? "Draw" : a > b ? "Team A won" : "Team B won";
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-gray-500">
                      {m.playedAt && formatDate(m.playedAt)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {a} – {b}
                    </span>
                    <span className="text-gray-600">{label}</span>
                  </div>
                );
              })}
            </Card>
          ) : (
            <EmptyState>No games played yet.</EmptyState>
          )}
        </section>

        {/* Subs owed */}
        <section>
          <SectionHeading title="Who owes subs" action={{ href: "/subs", label: "Ledger" }} />
          {owing.length > 0 ? (
            <Card className="space-y-3">
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-900">
                  £{totalOwed.toFixed(2)}
                </span>{" "}
                outstanding across {owing.length}{" "}
                {owing.length === 1 ? "player" : "players"}
              </p>
              {owing.slice(0, 5).map((p) => (
                <div key={p.playerId} className="flex items-center justify-between">
                  <Link
                    href={`/players/${p.playerId}`}
                    className="text-sm font-medium hover:text-green-700"
                  >
                    {p.name}
                  </Link>
                  <BalancePill balance={p.balance} />
                </div>
              ))}
            </Card>
          ) : (
            <EmptyState>Everyone&apos;s settled up. 🎉</EmptyState>
          )}
        </section>
      </div>
    </div>
  );
}
