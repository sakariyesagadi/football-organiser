import { prisma } from "@/lib/db";
import { getLedger } from "@/lib/subs";
import { SubsLedger } from "@/components/subs-ledger";

export const metadata = { title: "Subs — Football Organiser" };

export default async function SubsPage() {
  const [ledger, players] = await Promise.all([
    getLedger(),
    prisma.player.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Subs ledger</h1>
        <p className="text-sm text-gray-500">
          Running balance per player. Negative means they owe money.
        </p>
      </div>
      <SubsLedger initialLedger={ledger} players={players} />
    </div>
  );
}
