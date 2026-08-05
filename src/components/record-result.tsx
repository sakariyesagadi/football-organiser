"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  gameWeekId: string;
  teamAScore: number | null;
  teamBScore: number | null;
}

export function RecordResult({ gameWeekId, teamAScore, teamBScore }: Props) {
  const router = useRouter();
  const [a, setA] = useState(teamAScore?.toString() ?? "");
  const [b, setB] = useState(teamBScore?.toString() ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameWeekId,
        teamAScore: Number(a),
        teamBScore: Number(b),
      }),
    });

    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not save result.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex items-end gap-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-500">Team A</label>
        <input
          type="number"
          min="0"
          required
          value={a}
          onChange={(e) => setA(e.target.value)}
          className="w-16 rounded-md border border-gray-300 px-2 py-1.5 text-center text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>
      <span className="pb-1.5 text-gray-400">–</span>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-500">Team B</label>
        <input
          type="number"
          min="0"
          required
          value={b}
          onChange={(e) => setB(e.target.value)}
          className="w-16 rounded-md border border-gray-300 px-2 py-1.5 text-center text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-green-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save result"}
      </button>
      {error && <span className="pb-1.5 text-sm text-red-600">{error}</span>}
    </form>
  );
}
