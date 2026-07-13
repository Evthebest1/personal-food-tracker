"use client";

import { useState } from "react";
import VoiceLogger from "@/components/VoiceLogger";
import { NutritionEstimate } from "@/lib/anthropic";
import { localDateString } from "@/lib/date";

type Props = {
  onEstimated: (draft: NutritionEstimate) => void;
  onSavedDirect: () => void;
};

export default function ManualTextEntry({ onEstimated, onSavedDirect }: Props) {
  const [description, setDescription] = useState("");
  const [knowExactNumbers, setKnowExactNumbers] = useState(false);
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [estimating, setEstimating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEstimate() {
    if (!description.trim()) return;
    setEstimating(true);
    setError(null);
    try {
      const res = await fetch("/api/estimate/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong estimating this meal.");
        return;
      }
      onEstimated(json.estimate);
      setDescription("");
    } finally {
      setEstimating(false);
    }
  }

  async function handleSaveDirect() {
    if (!description.trim() || !calories) return;
    setSaving(true);
    await fetch("/api/entries/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entry_date: localDateString(),
        source: "manual",
        description,
        calories: Number(calories),
        protein_g: Number(protein) || 0,
        carbs_g: Number(carbs) || 0,
        fat_g: Number(fat) || 0,
      }),
    });
    setSaving(false);
    setDescription("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    onSavedDirect();
  }

  return (
    <div className="space-y-3 rounded-[2rem] bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-neutral-700">
          Describe or type it
        </h2>
        <VoiceLogger
          onTranscript={(text) =>
            setDescription((prev) => (prev ? `${prev} ${text}` : text))
          }
        />
      </div>

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="e.g. Grilled chicken salad with olive oil dressing"
        rows={3}
        className="w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
      />

      <label className="flex items-center gap-2 text-xs text-neutral-500">
        <input
          type="checkbox"
          checked={knowExactNumbers}
          onChange={(e) => setKnowExactNumbers(e.target.checked)}
        />
        I know the exact numbers (skip AI estimate)
      </label>

      {knowExactNumbers ? (
        <>
          <div className="grid grid-cols-4 gap-2">
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="Cal"
              className="rounded-2xl border border-neutral-200 px-2 py-2.5 text-sm outline-none focus:border-coral"
            />
            <input
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              placeholder="Protein"
              className="rounded-2xl border border-neutral-200 px-2 py-2.5 text-sm outline-none focus:border-coral"
            />
            <input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              placeholder="Carbs"
              className="rounded-2xl border border-neutral-200 px-2 py-2.5 text-sm outline-none focus:border-coral"
            />
            <input
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              placeholder="Fat"
              className="rounded-2xl border border-neutral-200 px-2 py-2.5 text-sm outline-none focus:border-coral"
            />
          </div>
          <button
            onClick={handleSaveDirect}
            disabled={saving || !description.trim() || !calories}
            className="font-display w-full rounded-full bg-coral py-3 font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save meal"}
          </button>
        </>
      ) : (
        <>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            onClick={handleEstimate}
            disabled={estimating || !description.trim()}
            className="font-display w-full rounded-full bg-coral py-3 font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
          >
            {estimating ? "Estimating…" : "Estimate macros"}
          </button>
        </>
      )}
    </div>
  );
}
