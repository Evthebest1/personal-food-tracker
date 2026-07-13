"use client";

import { useState } from "react";
import { FoodEntry } from "@/lib/types";

export default function FoodEntryEditForm({
  entry,
  onSave,
  onCancel,
}: {
  entry: FoodEntry;
  onSave: (updates: Partial<FoodEntry>) => Promise<void>;
  onCancel: () => void;
}) {
  const [description, setDescription] = useState(entry.description);
  const [calories, setCalories] = useState(String(entry.calories));
  const [protein, setProtein] = useState(String(entry.protein_g));
  const [carbs, setCarbs] = useState(String(entry.carbs_g));
  const [fat, setFat] = useState(String(entry.fat_g));
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave({
      description,
      calories: Number(calories),
      protein_g: Number(protein),
      carbs_g: Number(carbs),
      fat_g: Number(fat),
      was_edited: true,
    });
    setSaving(false);
  }

  return (
    <div className="space-y-2 rounded-2xl bg-white p-4">
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full rounded-xl border border-neutral-200 px-3 py-2 outline-none focus:border-neutral-400"
      />
      <div className="grid grid-cols-4 gap-2">
        <input
          type="number"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          placeholder="Cal"
          className="rounded-xl border border-neutral-200 px-2 py-2 text-sm outline-none focus:border-neutral-400"
        />
        <input
          type="number"
          value={protein}
          onChange={(e) => setProtein(e.target.value)}
          placeholder="Protein"
          className="rounded-xl border border-neutral-200 px-2 py-2 text-sm outline-none focus:border-neutral-400"
        />
        <input
          type="number"
          value={carbs}
          onChange={(e) => setCarbs(e.target.value)}
          placeholder="Carbs"
          className="rounded-xl border border-neutral-200 px-2 py-2 text-sm outline-none focus:border-neutral-400"
        />
        <input
          type="number"
          value={fat}
          onChange={(e) => setFat(e.target.value)}
          placeholder="Fat"
          className="rounded-xl border border-neutral-200 px-2 py-2 text-sm outline-none focus:border-neutral-400"
        />
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 rounded-xl bg-neutral-800 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 rounded-xl bg-neutral-100 py-2 text-sm font-medium text-neutral-600"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
