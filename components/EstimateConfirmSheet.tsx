"use client";

import { useState } from "react";
import { localDateString } from "@/lib/date";
import { NutritionEstimate } from "@/lib/anthropic";
import { PortionSize } from "@/components/PortionSelector";

type Props = {
  draft: NutritionEstimate;
  source: "photo" | "voice" | "text";
  portionSize?: PortionSize;
  imageBase64?: string;
  mediaType?: string;
  onSaved: () => void;
  onCancel: () => void;
};

export default function EstimateConfirmSheet({
  draft,
  source,
  portionSize,
  imageBase64,
  mediaType,
  onSaved,
  onCancel,
}: Props) {
  const [description, setDescription] = useState(draft.description);
  const [calories, setCalories] = useState(String(draft.calories));
  const [protein, setProtein] = useState(String(draft.protein_g));
  const [carbs, setCarbs] = useState(String(draft.carbs_g));
  const [fat, setFat] = useState(String(draft.fat_g));
  const [saving, setSaving] = useState(false);

  const wasEdited =
    description !== draft.description ||
    Number(calories) !== draft.calories ||
    Number(protein) !== draft.protein_g ||
    Number(carbs) !== draft.carbs_g ||
    Number(fat) !== draft.fat_g;

  async function handleSave() {
    setSaving(true);
    await fetch("/api/entries/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entry_date: localDateString(),
        source,
        description,
        portion_size: portionSize ?? null,
        calories: Number(calories),
        protein_g: Number(protein),
        carbs_g: Number(carbs),
        fat_g: Number(fat),
        ai_raw_response: draft,
        was_edited: wasEdited,
        image_base64: imageBase64,
        media_type: mediaType,
      }),
    });
    setSaving(false);
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
      <div className="w-full max-w-md rounded-t-[2rem] bg-white p-5 sm:rounded-[2rem]">
        <h2 className="font-display mb-1 text-center text-base font-semibold text-neutral-700">
          Review before saving
        </h2>
        <p className="mb-4 text-center text-xs text-neutral-400">
          Claude&apos;s estimate — adjust anything that looks off
        </p>

        <div className="space-y-3">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
          />
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-neutral-500">
              Calories
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-coral"
              />
            </label>
            <label className="text-xs text-neutral-500">
              Protein (g)
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-coral"
              />
            </label>
            <label className="text-xs text-neutral-500">
              Carbs (g)
              <input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-coral"
              />
            </label>
            <label className="text-xs text-neutral-500">
              Fat (g)
              <input
                type="number"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-neutral-200 px-3 py-2.5 outline-none focus:border-coral"
              />
            </label>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="font-display flex-1 rounded-full bg-coral py-3 font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            onClick={onCancel}
            disabled={saving}
            className="font-display flex-1 rounded-full bg-neutral-100 py-3 font-semibold text-neutral-600"
          >
            Discard
          </button>
        </div>
      </div>
    </div>
  );
}
