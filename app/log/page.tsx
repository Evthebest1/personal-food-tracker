"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { localDateString } from "@/lib/date";

export default function LogPage() {
  const router = useRouter();
  const today = localDateString();

  const [description, setDescription] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [savingFood, setSavingFood] = useState(false);
  const [foodSaved, setFoodSaved] = useState(false);

  const [exerciseDescription, setExerciseDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [savingExercise, setSavingExercise] = useState(false);
  const [exerciseSaved, setExerciseSaved] = useState(false);

  async function handleSaveFood(e: React.FormEvent) {
    e.preventDefault();
    setSavingFood(true);
    await fetch("/api/entries/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entry_date: today,
        source: "manual",
        description,
        calories: Number(calories),
        protein_g: Number(protein) || 0,
        carbs_g: Number(carbs) || 0,
        fat_g: Number(fat) || 0,
      }),
    });
    setSavingFood(false);
    setFoodSaved(true);
    setDescription("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setTimeout(() => setFoodSaved(false), 2000);
    router.refresh();
  }

  async function handleSaveExercise(e: React.FormEvent) {
    e.preventDefault();
    setSavingExercise(true);
    await fetch("/api/entries/exercise", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entry_date: today,
        description: exerciseDescription,
        duration_minutes: duration ? Number(duration) : null,
      }),
    });
    setSavingExercise(false);
    setExerciseSaved(true);
    setExerciseDescription("");
    setDuration("");
    setTimeout(() => setExerciseSaved(false), 2000);
    router.refresh();
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pt-8">
      <h1 className="mb-6 text-center text-lg font-medium text-neutral-500">
        Log
      </h1>

      <p className="mb-4 rounded-2xl bg-amber-50 p-3 text-center text-xs text-amber-700">
        Photo and voice logging are coming soon — for now, log meals with exact
        numbers below.
      </p>

      <form
        onSubmit={handleSaveFood}
        className="mb-6 space-y-3 rounded-3xl bg-white p-5"
      >
        <h2 className="font-medium text-neutral-700">Log a meal</h2>
        <input
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What did you eat?"
          className="w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-neutral-400"
        />
        <div className="grid grid-cols-4 gap-2">
          <input
            required
            type="number"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="Cal"
            className="rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-neutral-400"
          />
          <input
            type="number"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            placeholder="Protein"
            className="rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-neutral-400"
          />
          <input
            type="number"
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
            placeholder="Carbs"
            className="rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-neutral-400"
          />
          <input
            type="number"
            value={fat}
            onChange={(e) => setFat(e.target.value)}
            placeholder="Fat"
            className="rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-neutral-400"
          />
        </div>
        <button
          type="submit"
          disabled={savingFood}
          className="w-full rounded-2xl bg-neutral-800 py-3 font-medium text-white disabled:opacity-40"
        >
          {savingFood ? "Saving…" : foodSaved ? "Saved ✓" : "Save meal"}
        </button>
      </form>

      <form
        onSubmit={handleSaveExercise}
        className="space-y-3 rounded-3xl bg-white p-5"
      >
        <h2 className="font-medium text-neutral-700">Log activity</h2>
        <input
          required
          value={exerciseDescription}
          onChange={(e) => setExerciseDescription(e.target.value)}
          placeholder="e.g. Ran 30 min, gym session"
          className="w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-neutral-400"
        />
        <input
          type="number"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="Duration (minutes, optional)"
          className="w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-neutral-400"
        />
        <button
          type="submit"
          disabled={savingExercise}
          className="w-full rounded-2xl bg-neutral-200 py-3 font-medium text-neutral-700 disabled:opacity-40"
        >
          {savingExercise ? "Saving…" : exerciseSaved ? "Saved ✓" : "Save activity"}
        </button>
      </form>
    </main>
  );
}
