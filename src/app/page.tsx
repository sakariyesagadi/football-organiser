import { prisma } from "@/lib/db";
import { AvailabilityForm } from "@/components/availability-form";
import { TeamDisplay } from "@/components/team-display";

export default async function Home() {
  const currentWeek = await prisma.gameWeek.findFirst({
    orderBy: { date: "desc" },
    include: {
      availability: { include: { player: true } },
      match: { include: { teams: { include: { player: true } } } },
    },
  });

  const players = await prisma.player.findMany({
    orderBy: { name: "asc" },
  });

  if (!currentWeek) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No game scheduled yet.</p>
      </div>
    );
  }

  const confirmed = currentWeek.availability
    .filter((a) => a.status === "in")
    .map((a) => a.player);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-medium mb-4">
          This week — {new Date(currentWeek.date).toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "short",
          })}
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          {confirmed.length}/{currentWeek.maxPlayers} confirmed
        </p>
        <AvailabilityForm
          gameWeekId={currentWeek.id}
          players={players}
          existing={currentWeek.availability}
        />
      </section>

      {currentWeek.match && (
        <section>
          <h2 className="text-lg font-medium mb-4">Teams</h2>
          <TeamDisplay match={currentWeek.match} />
        </section>
      )}
    </div>
  );
}
