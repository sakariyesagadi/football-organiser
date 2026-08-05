"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function GenerateTeams({
  gameWeekId,
  confirmedCount,
  hasTeams,
}: {
  gameWeekId: string;
  confirmedCount: number;
  hasTeams: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);

    const res = await fetch("/api/teams/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameWeekId }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not generate teams.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-4 flex items-center gap-3">
      <button
        onClick={handleGenerate}
        disabled={loading || confirmedCount < 2}
        className="rounded-md border border-green-600 px-4 py-1.5 text-sm font-medium text-green-700 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading
          ? "Balancing…"
          : hasTeams
          ? "Re-generate balanced teams"
          : "Generate balanced teams"}
      </button>
      {confirmedCount < 2 && (
        <span className="text-sm text-gray-400">Need at least 2 confirmed</span>
      )}
      {error && <span className="text-sm text-red-600">{error}</span>}
    </div>
  );
}
