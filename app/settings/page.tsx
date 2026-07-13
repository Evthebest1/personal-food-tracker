"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/targets")
      .then((r) => r.json())
      .then((json) => {
        if (json.targets) {
          setCalories(String(json.targets.calories));
          setProtein(String(json.targets.protein_g));
          setCarbs(String(json.targets.carbs_g));
          setFat(String(json.targets.fat_g));
        }
        setLoading(false);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/targets", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        calories: Number(calories),
        protein_g: Number(protein),
        carbs_g: Number(carbs),
        fat_g: Number(fat),
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      router.push("/");
    }, 800);
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pt-8">
      <h1 className="font-display mb-6 text-center text-xl font-semibold text-neutral-700">
        Daily targets
      </h1>
      {loading ? (
        <p className="text-center text-neutral-400">Loading…</p>
      ) : (
        <form onSubmit={handleSave} className="space-y-3 rounded-[2rem] bg-white p-5">
          <label className="block text-sm text-neutral-500">
            Calories
            <input
              required
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
            />
          </label>
          <label className="block text-sm text-neutral-500">
            Protein (g)
            <input
              required
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
            />
          </label>
          <label className="block text-sm text-neutral-500">
            Carbs (g)
            <input
              required
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
            />
          </label>
          <label className="block text-sm text-neutral-500">
            Fat (g)
            <input
              required
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="font-display w-full rounded-full bg-coral py-3 font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
          >
            {saving ? "Saving…" : saved ? "Saved ✓" : "Save targets"}
          </button>
        </form>
      )}
    </main>
  );
}
