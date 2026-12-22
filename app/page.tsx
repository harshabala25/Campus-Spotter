"use client";

import { useEffect, useState } from "react";

type Spot = {
  id: string;
  name: string;
  wifi_rating: number;
  has_outlets: boolean;
  note: string | null;
  created_at: string;
};

export default function Home() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchSpots(): Promise<{ spots?: Spot[]; error?: string }> {
    try {
      const res = await fetch("/api/spots", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        return { error: data.error || "Could not load study spots." };
      }
      return { spots: data };
    } catch {
      return {
        error: "Could not reach the server. Check your connection and try again.",
      };
    }
  }

  function showResult(result: { spots?: Spot[]; error?: string }) {
    if (result.spots) setSpots(result.spots);
    if (result.error) setError(result.error);
    setLoading(false);
  }

  useEffect(() => {
    fetchSpots().then(showResult);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Campus Spotter</h1>
        <p className="mt-2 text-zinc-600">
          Study spots shared by students. Newest first.
        </p>

        <section className="mt-8">
          {loading && <p className="text-zinc-500">Loading study spots...</p>}

          {!loading && error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
              <p>{error}</p>
              <button
                onClick={() => {
                  setLoading(true);
                  setError(null);
                  fetchSpots().then(showResult);
                }}
                className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && spots.length === 0 && (
            <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-zinc-500">
              No study spots yet. Be the first to share one!
            </p>
          )}

          {!loading && !error && spots.length > 0 && (
            <ul className="space-y-4">
              {spots.map((spot) => (
                <li
                  key={spot.id}
                  className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
                >
                  <h2 className="text-lg font-semibold">{spot.name}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
                      Wi-Fi {spot.wifi_rating}/5
                    </span>
                    <span
                      className={
                        spot.has_outlets
                          ? "rounded-full bg-green-50 px-2.5 py-0.5 font-medium text-green-700"
                          : "rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium text-zinc-600"
                      }
                    >
                      {spot.has_outlets ? "Has outlets" : "No outlets"}
                    </span>
                  </div>
                  {spot.note && (
                    <p className="mt-3 text-zinc-700">{spot.note}</p>
                  )}
                  <p className="mt-3 text-xs text-zinc-400">
                    Added {new Date(spot.created_at).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
