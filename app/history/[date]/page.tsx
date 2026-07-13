"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import ProgressRing from "@/components/ProgressRing";
import FoodEntryEditForm from "@/components/FoodEntryEditForm";
import EntryPhoto from "@/components/EntryPhoto";
import { formatDisplayDate } from "@/lib/date";
import { FoodEntry, ExerciseEntry, DailyTargets, sumTotals } from "@/lib/types";

export default function DayDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = use(params);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [exercise, setExercise] = useState<ExerciseEntry[]>([]);
  const [targets, setTargets] = useState<DailyTargets | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    (async () => {
      const [foodRes, exerciseRes, targetsRes] = await Promise.all([
        fetch(`/api/entries/food?date=${date}`),
        fetch(`/api/entries/exercise?date=${date}`),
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
  }, [date]);

  async function handleDeleteFood(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    await fetch(`/api/entries/food/${id}`, { method: "DELETE" });
  }

  async function handleDeleteExercise(id: string) {
    setExercise((prev) => prev.filter((e) => e.id !== id));
    await fetch(`/api/entries/exercise/${id}`, { method: "DELETE" });
  }

  async function handleSaveEdit(id: string, updates: Partial<FoodEntry>) {
    const res = await fetch(`/api/entries/food/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (json.entry) {
      setEntries((prev) => prev.map((e) => (e.id === id ? json.entry : e)));
    }
    setEditingId(null);
  }

  const totals = sumTotals(entries);

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pt-8">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/history" className="text-sm text-neutral-400">
          ← Back
        </Link>
        <h1 className="text-lg font-medium text-neutral-700">
          {formatDisplayDate(date)}
        </h1>
        <span className="w-10" />
      </div>

      {loading || !targets ? (
        <p className="mt-12 text-center text-neutral-400">Loading…</p>
      ) : (
        <>
          <div className="flex flex-col items-center gap-6">
            <ProgressRing
              value={totals.calories}
              target={targets.calories}
              size={160}
              strokeWidth={14}
              color="#FF6B4A"
              centerText={`${Math.round(totals.calories)}`}
              label={`of ${targets.calories} cal`}
            />
            <div className="flex justify-center gap-5">
              <ProgressRing
                value={totals.protein_g}
                target={targets.protein_g}
                size={80}
                strokeWidth={8}
                color="#3AB6A6"
                centerText={`${Math.round(totals.protein_g)}g`}
                label="protein"
              />
              <ProgressRing
                value={totals.carbs_g}
                target={targets.carbs_g}
                size={80}
                strokeWidth={8}
                color="#FFB84D"
                centerText={`${Math.round(totals.carbs_g)}g`}
                label="carbs"
              />
              <ProgressRing
                value={totals.fat_g}
                target={targets.fat_g}
                size={80}
                strokeWidth={8}
                color="#8C7AE6"
                centerText={`${Math.round(totals.fat_g)}g`}
                label="fat"
              />
            </div>
          </div>

          <section className="mt-8">
            <h2 className="mb-2 text-sm font-medium text-neutral-500">Meals</h2>
            {entries.length === 0 ? (
              <p className="rounded-2xl bg-white p-4 text-center text-sm text-neutral-400">
                Nothing logged this day.
              </p>
            ) : (
              <ul className="space-y-2">
                {entries.map((e) =>
                  editingId === e.id ? (
                    <li key={e.id}>
                      <FoodEntryEditForm
                        entry={e}
                        onSave={(updates) => handleSaveEdit(e.id, updates)}
                        onCancel={() => setEditingId(null)}
                      />
                    </li>
                  ) : (
                    <li
                      key={e.id}
                      className="flex items-center gap-3 rounded-2xl bg-white p-4"
                    >
                      {e.photo_storage_path && (
                        <EntryPhoto path={e.photo_storage_path} />
                      )}
                      <button
                        onClick={() => setEditingId(e.id)}
                        className="flex-1 text-left"
                      >
                        <p className="font-medium text-neutral-800">
                          {e.description}
                        </p>
                        <p className="text-xs text-neutral-400">
                          {Math.round(e.calories)} cal · P
                          {Math.round(e.protein_g)}g · C{Math.round(e.carbs_g)}g ·
                          F{Math.round(e.fat_g)}g
                          {e.was_edited && " · edited"}
                        </p>
                      </button>
                      <button
                        onClick={() => handleDeleteFood(e.id)}
                        className="ml-3 shrink-0 rounded-full px-3 py-1 text-xs text-neutral-400 hover:bg-neutral-100 hover:text-red-500"
                      >
                        Delete
                      </button>
                    </li>
                  )
                )}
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

          <div className="mt-8 mb-4">
            <Link
              href={`/api/trading-card/${date}`}
              target="_blank"
              className="block w-full rounded-2xl bg-neutral-800 py-3 text-center font-medium text-white"
            >
              Generate trading card
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
