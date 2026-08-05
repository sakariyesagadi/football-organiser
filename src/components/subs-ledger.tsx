"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, BalancePill } from "@/components/ui";
import type { PlayerBalance } from "@/lib/subs";

interface Props {
  initialLedger: PlayerBalance[];
  players: { id: string; name: string }[];
}

export function SubsLedger({ initialLedger, players }: Props) {
  const router = useRouter();
  const [playerId, setPlayerId] = useState(players[0]?.id ?? "");
  const [type, setType] = useState<"payment" | "charge">("payment");
  const [amount, setAmount] = useState("5");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalOwed = initialLedger
    .filter((p) => p.balance < 0)
    .reduce((sum, p) => sum + Math.abs(p.balance), 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/subs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, type, amount: Number(amount), note }),
    });

    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      return;
    }
    setNote("");
    router.refresh();
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2">
        <Card className="overflow-hidden !p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3 text-right">Charged</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {initialLedger.map((p) => (
                <tr key={p.playerId} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/players/${p.playerId}`} className="hover:text-green-700">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-gray-600">
                    £{p.charged.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-gray-600">
                    £{p.paid.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <BalancePill balance={p.balance} />
                  </td>
                </tr>
              ))}
              {initialLedger.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    No players yet.
                  </td>
                </tr>
              )}
            </tbody>
            {totalOwed > 0 && (
              <tfoot className="border-t border-gray-200 bg-gray-50 text-sm">
                <tr>
                  <td className="px-4 py-3 font-medium" colSpan={3}>
                    Total outstanding
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-red-700">
                    £{totalOwed.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </Card>
      </div>

      <div>
        <Card>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Record entry
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Player</label>
              <select
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              >
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(["payment", "charge"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`rounded-md px-3 py-2 text-sm font-medium capitalize ${
                      type === t
                        ? t === "payment"
                          ? "bg-green-600 text-white"
                          : "bg-amber-500 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Amount (£)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Note (optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. paid via bank transfer"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting || !playerId}
              className="w-full rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Add entry"}
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
