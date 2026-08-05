"use client";

import { useState } from "react";

interface Player {
  id: string;
  name: string;
}

interface Availability {
  playerId: string;
  status: string;
}

interface Props {
  gameWeekId: string;
  players: Player[];
  existing: Availability[];
}

export function AvailabilityForm({ gameWeekId, players, existing }: Props) {
  const [statuses, setStatuses] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const a of existing) {
      map[a.playerId] = a.status;
    }
    return map;
  });

  async function handleToggle(playerId: string, status: string) {
    setStatuses((prev) => ({ ...prev, [playerId]: status }));

    await fetch("/api/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameWeekId, playerId, status }),
    });
  }

  return (
    <ul className="space-y-2">
      {players.map((player) => {
        const current = statuses[player.id];
        return (
          <li key={player.id} className="flex items-center gap-3">
            <span className="w-32 text-sm">{player.name}</span>
            <div className="flex gap-1">
              {(["in", "out", "maybe"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => handleToggle(player.id, s)}
                  className={`px-3 py-1 text-xs rounded ${
                    current === s
                      ? s === "in"
                        ? "bg-green-600 text-white"
                        : s === "out"
                        ? "bg-red-600 text-white"
                        : "bg-yellow-500 text-white"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
