import { prisma } from "@/lib/db";

export interface PlayerBalance {
  playerId: string;
  name: string;
  charged: number; // total subs charged to the player
  paid: number; // total money the player has paid in
  balance: number; // paid - charged. Negative => the player owes money.
}

/**
 * Turns a set of ledger entries into a signed amount.
 *   charge  -> negative (increases what they owe)
 *   payment -> positive (reduces what they owe)
 */
export function signedAmount(entry: { type: string; amount: number }): number {
  return entry.type === "payment" ? entry.amount : -entry.amount;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Computes the running subs balance for every player, sorted by who owes most. */
export async function getLedger(): Promise<PlayerBalance[]> {
  const players = await prisma.player.findMany({
    orderBy: { name: "asc" },
    include: { ledger: true },
  });

  const balances = players.map((player) => {
    let charged = 0;
    let paid = 0;
    for (const entry of player.ledger) {
      if (entry.type === "payment") paid += entry.amount;
      else charged += entry.amount;
    }
    return {
      playerId: player.id,
      name: player.name,
      charged: round2(charged),
      paid: round2(paid),
      balance: round2(paid - charged),
    };
  });

  // Biggest debtors first, then alphabetical.
  return balances.sort((a, b) => a.balance - b.balance || a.name.localeCompare(b.name));
}

/** Players currently in debt (balance < 0). */
export function debtors(balances: PlayerBalance[]): PlayerBalance[] {
  return balances.filter((b) => b.balance < 0);
}
