"use client";

import { useEffect, useState, type SubmitEvent } from "react";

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

  const [name, setName] = useState("");
  const [wifiRating, setWifiRating] = useState("");
  const [hasOutlets, setHasOutlets] = useState(false);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch("/api/spots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          wifi_rating: wifiRating === "" ? null : Number(wifiRating),
          has_outlets: hasOutlets,
          note,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Could not save the study spot.");
        return;
      }

      setSpots((current) => [data, ...current]);
      setName("");
      setWifiRating("");
      setHasOutlets(false);
      setNote("");
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Campus Spotter</h1>
        <p className="mt-2 text-zinc-600">
          Study spots shared by students. Newest first.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
        >
          <h2 className="text-lg font-semibold">Share a study spot</h2>

          <div>
            <label htmlFor="name" className="block text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Library 3rd floor"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wifi" className="block text-sm font-medium">
              Wi-Fi rating
            </label>
            <select
              id="wifi"
              value={wifiRating}
              onChange={(e) => setWifiRating(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
            >
              <option value="">Choose a rating</option>
              <option value="1">1 - Barely works</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5 - Super fast</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2 py-1 text-sm font-medium">
            <input
              type="checkbox"
              checked={hasOutlets}
              onChange={(e) => setHasOutlets(e.target.checked)}
              className="h-5 w-5"
            />
            Has power outlets
          </label>

          <div>
            <label htmlFor="note" className="block text-sm font-medium">
              Note <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="Noise, seating, coffee..."
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          {formError && (
            <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Add spot"}
          </button>
        </form>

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
                className="mt-3 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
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
                  <h2 className="text-lg font-semibold break-words">{spot.name}</h2>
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
                    <p className="mt-3 break-words whitespace-pre-line text-zinc-700">{spot.note}</p>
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
