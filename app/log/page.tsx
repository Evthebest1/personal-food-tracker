"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { localDateString } from "@/lib/date";
import PhotoCapture from "@/components/PhotoCapture";
import ManualTextEntry from "@/components/ManualTextEntry";
import EstimateConfirmSheet from "@/components/EstimateConfirmSheet";
import { PortionSize } from "@/components/PortionSelector";
import { NutritionEstimate } from "@/lib/anthropic";

type PendingEstimate = {
  draft: NutritionEstimate;
  source: "photo" | "voice" | "text";
  portionSize?: PortionSize;
  imageBase64?: string;
  mediaType?: string;
};

export default function LogPage() {
  const router = useRouter();
  const today = localDateString();

  const [pending, setPending] = useState<PendingEstimate | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  const [exerciseDescription, setExerciseDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [savingExercise, setSavingExercise] = useState(false);
  const [exerciseSaved, setExerciseSaved] = useState(false);

  function flashSaved() {
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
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
      <h1 className="font-display mb-6 text-center text-xl font-semibold text-neutral-700">
        Log
      </h1>

      {savedFlash && (
        <p className="animate-count-up mb-4 rounded-2xl bg-teal-soft p-3 text-center text-sm font-medium text-teal">
          Saved ✓ — check the Home tab
        </p>
      )}

      <div className="mb-6">
        <PhotoCapture
          onEstimated={({ draft, portionSize, imageBase64, mediaType }) =>
            setPending({ draft, source: "photo", portionSize, imageBase64, mediaType })
          }
        />
      </div>

      <div className="mb-6">
        <ManualTextEntry
          onEstimated={(draft) => setPending({ draft, source: "text" })}
          onSavedDirect={flashSaved}
        />
      </div>

      <form
        onSubmit={handleSaveExercise}
        className="space-y-3 rounded-[2rem] bg-white p-5"
      >
        <h2 className="font-display font-semibold text-neutral-700">
          Log activity
        </h2>
        <input
          required
          value={exerciseDescription}
          onChange={(e) => setExerciseDescription(e.target.value)}
          placeholder="e.g. Ran 30 min, gym session"
          className="w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
        />
        <input
          type="number"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="Duration (minutes, optional)"
          className="w-full rounded-2xl border border-neutral-200 px-4 py-2.5 outline-none focus:border-coral"
        />
        <button
          type="submit"
          disabled={savingExercise}
          className="font-display w-full rounded-full bg-neutral-800 py-3 font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
        >
          {savingExercise ? "Saving…" : exerciseSaved ? "Saved ✓" : "Save activity"}
        </button>
      </form>

      {pending && (
        <EstimateConfirmSheet
          draft={pending.draft}
          source={pending.source}
          portionSize={pending.portionSize}
          imageBase64={pending.imageBase64}
          mediaType={pending.mediaType}
          onSaved={() => {
            setPending(null);
            flashSaved();
          }}
          onCancel={() => setPending(null)}
        />
      )}
    </main>
  );
}
