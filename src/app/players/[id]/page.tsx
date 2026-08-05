import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getPlayerStats } from "@/lib/stats";
import { getLedger } from "@/lib/subs";
import { Card, SectionHeading, FormBadges, BalancePill, EmptyState } from "@/components/ui";

function streakLabel(streak: number): string {
  if (streak === 0) return "—";
  const n = Math.abs(streak);
  return streak > 0 ? `${n} win${n > 1 ? "s" : ""}` : `${n} loss${n > 1 ? "es" : ""}`;
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-lg bg-gray-50 px-4 py-3 text-center">
      <p className={`text-2xl font-bold tabular-nums ${accent ?? ""}`}>{value}</p>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
    </div>
  );
}

export default async function PlayerProfile({ params }: { params: { id: string } }) {
  const stats = await getPlayerStats(params.id);
  if (!stats) notFound();

  const [ledger, entries] = await Promise.all([
    getLedger(),
    prisma.ledgerEntry.findMany({
      where: { playerId: params.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const balance = ledger.find((b) => b.playerId === params.id)?.balance ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/players" className="text-sm text-green-700 hover:text-green-800">
          ← All players
        </Link>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{stats.name}</h1>
            <p className="text-sm text-gray-500">Rating {stats.rating}/10</p>
          </div>
          <BalancePill balance={balance} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Played" value={String(stats.played)} />
        <Stat label="Win rate" value={`${stats.winRate}%`} accent="text-green-700" />
        <Stat label="Current streak" value={streakLabel(stats.currentStreak)} />
        <Stat label="Best win streak" value={String(stats.longestWinStreak)} />
      </div>

      <section>
        <SectionHeading title="Record" />
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex gap-6 text-sm">
              <span>
                <span className="font-semibold text-green-700">{stats.wins}</span> won
              </span>
              <span>
                <span className="font-semibold text-gray-500">{stats.draws}</span> drawn
              </span>
              <span>
                <span className="font-semibold text-red-600">{stats.losses}</span> lost
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-wide text-gray-500">Form</span>
              <FormBadges form={stats.form} />
            </div>
          </div>
        </Card>
      </section>

      <section>
        <SectionHeading title="Subs history" action={{ href: "/subs", label: "Ledger" }} />
        {entries.length > 0 ? (
          <Card className="space-y-2">
            {entries.map((e) => (
              <div
                key={e.id}
                className="flex items-center justify-between border-b border-gray-100 pb-2 text-sm last:border-0 last:pb-0"
              >
                <div>
                  <span
                    className={`font-medium capitalize ${
                      e.type === "payment" ? "text-green-700" : "text-amber-600"
                    }`}
                  >
                    {e.type}
                  </span>
                  {e.note && <span className="ml-2 text-gray-500">{e.note}</span>}
                </div>
                <div className="flex items-center gap-4">
                  <span className="tabular-nums">
                    {e.type === "payment" ? "+" : "−"}£{e.amount.toFixed(2)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {e.createdAt.toLocaleDateString("en-GB")}
                  </span>
                </div>
              </div>
            ))}
          </Card>
        ) : (
          <EmptyState>No subs recorded for {stats.name} yet.</EmptyState>
        )}
      </section>
    </div>
  );
}
