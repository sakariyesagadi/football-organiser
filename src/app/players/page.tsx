import Link from "next/link";
import { getAllPlayerStats } from "@/lib/stats";
import { Card, EmptyState, FormBadges } from "@/components/ui";

export const metadata = { title: "Players — Football Organiser" };

export default async function PlayersPage() {
  const stats = await getAllPlayerStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Players</h1>
        <p className="text-sm text-gray-500">
          Ranked by win rate across all recorded games.
        </p>
      </div>

      {stats.length === 0 ? (
        <EmptyState>No players yet.</EmptyState>
      ) : (
        <Card className="overflow-hidden !p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3 text-center">P</th>
                <th className="px-4 py-3 text-center">W</th>
                <th className="px-4 py-3 text-center">D</th>
                <th className="px-4 py-3 text-center">L</th>
                <th className="px-4 py-3 text-center">Win %</th>
                <th className="px-4 py-3">Form</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.map((s, i) => (
                <tr key={s.playerId} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/players/${s.playerId}`}
                      className="hover:text-green-700"
                    >
                      {s.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums">{s.played}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-green-700">
                    {s.wins}
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-gray-500">
                    {s.draws}
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-red-600">
                    {s.losses}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold tabular-nums">
                    {s.winRate}%
                  </td>
                  <td className="px-4 py-3">
                    <FormBadges form={s.form} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
