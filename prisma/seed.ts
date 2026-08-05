import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PLAYER_NAMES = [
  "Alex", "Ben", "Chris", "Danny", "Ed", "Femi",
  "Gav", "Harry", " Isaac", "Jay",
];

async function main() {
  console.log("Seeding…");

  // Organiser login: organiser@example.com / password123
  const passwordHash = await bcrypt.hash("password123", 10);
  await prisma.user.upsert({
    where: { email: "organiser@example.com" },
    update: {},
    create: {
      email: "organiser@example.com",
      name: "The Organiser",
      passwordHash,
      role: "admin",
    },
  });

  const players = await Promise.all(
    PLAYER_NAMES.map((name, i) =>
      prisma.player.create({
        data: { name: name.trim(), rating: 3 + (i % 6) },
      })
    )
  );

  // Three past game weeks with recorded results, and one upcoming.
  const today = new Date();
  const weeks = [-21, -14, -7, 7].map((offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    d.setHours(19, 0, 0, 0);
    return d;
  });

  for (let w = 0; w < weeks.length; w++) {
    const isPast = weeks[w] < today;
    const gw = await prisma.gameWeek.create({
      data: {
        date: weeks[w],
        location: "Powerleague Shoreditch",
        subsAmount: 5,
      },
    });

    // Everyone in for the demo.
    await prisma.availability.createMany({
      data: players.map((p) => ({
        playerId: p.id,
        gameWeekId: gw.id,
        status: "in",
      })),
    });

    if (isPast) {
      const half = Math.ceil(players.length / 2);
      const teamA = players.slice(0, half);
      const teamB = players.slice(half);
      const teamAScore = 3 + (w % 3);
      const teamBScore = 2 + ((w + 1) % 3);

      const match = await prisma.match.create({
        data: {
          gameWeekId: gw.id,
          teamAScore,
          teamBScore,
          playedAt: weeks[w],
        },
      });

      await prisma.teamSlot.createMany({
        data: [
          ...teamA.map((p) => ({ matchId: match.id, playerId: p.id, team: "A" })),
          ...teamB.map((p) => ({ matchId: match.id, playerId: p.id, team: "B" })),
        ],
      });

      // Charge everyone subs; some pay, some don't.
      for (const [i, p] of players.entries()) {
        await prisma.ledgerEntry.create({
          data: { playerId: p.id, type: "charge", amount: 5, note: "Weekly subs" },
        });
        if (i % 3 !== 0) {
          await prisma.ledgerEntry.create({
            data: { playerId: p.id, type: "payment", amount: 5, note: "Paid" },
          });
        }
      }
    }
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
