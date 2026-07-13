"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProgressRing from "@/components/ProgressRing";
import EntryPhoto from "@/components/EntryPhoto";
import { localDateString, formatDisplayDate } from "@/lib/date";
import { FoodEntry, ExerciseEntry, DailyTargets, sumTotals } from "@/lib/types";

export default function HomePage() {
  const [today] = useState(() => localDateString());
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [exercise, setExercise] = useState<ExerciseEntry[]>([]);
  const [targets, setTargets] = useState<DailyTargets | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    (async () => {
      const [foodRes, exerciseRes, targetsRes] = await Promise.all([
        fetch(`/api/entries/food?date=${today}`),
        fetch(`/api/entries/exercise?date=${today}`),
        fetch(`/api/targets`),
      ]);
      const [foodJson, exerciseJson, targetsJson] = await Promise.all([
        foodRes.json(),
        exerciseRes.json(),
        targetsRes.json(),
      ]);
      if (ignore) return;
      setEntries(foodJson.entries ?? []);
      setExercise(exerciseJson.entries ?? []);
      setTargets(targetsJson.targets ?? null);
      setLoading(false);
    })();

    return () => {
      ignore = true;
    };
  }, [today]);

  async function handleDeleteFood(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    await fetch(`/api/entries/food/${id}`, { method: "DELETE" });
  }

  async function handleDeleteExercise(id: string) {
    setExercise((prev) => prev.filter((e) => e.id !== id));
    await fetch(`/api/entries/exercise/${id}`, { method: "DELETE" });
  }

  const totals = sumTotals(entries);

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pt-8">
      <h1 className="font-display text-center text-xl font-semibold text-neutral-700">
        {formatDisplayDate(today)}
      </h1>

      {loading || !targets ? (
        <p className="mt-12 text-center text-neutral-400">Loading…</p>
      ) : (
        <>
          <div className="mt-6 flex flex-col items-center gap-6">
            <ProgressRing
              value={totals.calories}
              target={targets.calories}
              size={180}
              strokeWidth={16}
              color="#FF6B4A"
              label={`of ${targets.calories} cal`}
            />
            <div className="flex justify-center gap-6">
              <ProgressRing
                value={totals.protein_g}
                target={targets.protein_g}
                size={90}
                strokeWidth={9}
                color="#3AB6A6"
                unit="g"
                label="protein"
              />
              <ProgressRing
                value={totals.carbs_g}
                target={targets.carbs_g}
                size={90}
                strokeWidth={9}
                color="#FFB84D"
                unit="g"
                label="carbs"
              />
              <ProgressRing
                value={totals.fat_g}
                target={targets.fat_g}
                size={90}
                strokeWidth={9}
                color="#8C7AE6"
                unit="g"
                label="fat"
              />
            </div>
          </div>

          <section className="mt-10">
            <h2 className="mb-2 text-sm font-medium text-neutral-500">
              Today&apos;s meals
            </h2>
            {entries.length === 0 ? (
              <p className="rounded-2xl bg-white p-4 text-center text-sm text-neutral-400">
                Nothing logged yet — head to the Log tab.
              </p>
            ) : (
              <ul className="space-y-2">
                {entries.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center gap-3 rounded-2xl bg-white p-4"
                  >
                    {e.photo_storage_path && (
                      <EntryPhoto path={e.photo_storage_path} />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-neutral-800">
                        {e.description}
                      </p>
                      <p className="text-xs text-neutral-400">
                        {Math.round(e.calories)} cal · P{Math.round(e.protein_g)}
                        g · C{Math.round(e.carbs_g)}g · F{Math.round(e.fat_g)}g
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteFood(e.id)}
                      className="ml-3 shrink-0 rounded-full px-3 py-1 text-xs text-neutral-400 hover:bg-neutral-100 hover:text-red-500"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {exercise.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-2 text-sm font-medium text-neutral-500">
                Activity
              </h2>
              <ul className="space-y-2">
                {exercise.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between rounded-2xl bg-white p-4"
                  >
                    <div>
                      <p className="font-medium text-neutral-800">
                        {e.description}
                      </p>
                      {e.duration_minutes && (
                        <p className="text-xs text-neutral-400">
                          {e.duration_minutes} min
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteExercise(e.id)}
                      className="ml-3 shrink-0 rounded-full px-3 py-1 text-xs text-neutral-400 hover:bg-neutral-100 hover:text-red-500"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {entries.length > 0 && (
            <div className="mt-8">
              <Link
                href={`/api/trading-card/${today}?force=1`}
                target="_blank"
                className="font-display block w-full rounded-full bg-lavender py-3 text-center font-semibold text-white transition-transform active:scale-95"
              >
                Generate trading card
              </Link>
            </div>
          )}

          <div className="mt-4 text-center">
            <Link href="/settings" className="text-xs text-neutral-400 underline">
              Edit daily targets
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
