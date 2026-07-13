"use client";

import { useState } from "react";
import PortionSelector, { PortionSize } from "@/components/PortionSelector";
import { resizeImageToBase64 } from "@/lib/image";
import { NutritionEstimate } from "@/lib/anthropic";

type Props = {
  onEstimated: (args: {
    draft: NutritionEstimate;
    portionSize: PortionSize;
    imageBase64: string;
    mediaType: string;
  }) => void;
};

export default function PhotoCapture({ onEstimated }: Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [portionSize, setPortionSize] = useState<PortionSize>("medium");
  const [resized, setResized] = useState<{ base64: string; mediaType: string } | null>(
    null
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPreviewUrl(URL.createObjectURL(file));
    const result = await resizeImageToBase64(file);
    setResized(result);
  }

  async function handleAnalyze() {
    if (!resized) return;
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/estimate/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_base64: resized.base64,
          media_type: resized.mediaType,
          portion_size: portionSize,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong analyzing the photo.");
        return;
      }
      onEstimated({
        draft: json.estimate,
        portionSize,
        imageBase64: resized.base64,
        mediaType: resized.mediaType,
      });
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="space-y-3 rounded-[2rem] bg-white p-5">
      <h2 className="font-display font-semibold text-neutral-700">Photo</h2>

      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt="Meal preview"
          className="h-48 w-full rounded-2xl object-cover"
        />
      ) : (
        <label className="flex h-48 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-coral-soft text-coral">
          <span aria-hidden className="text-3xl">📷</span>
          <span className="text-sm font-medium">Tap to take or choose a photo</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}

      {previewUrl && (
        <>
          <p className="text-xs text-neutral-500">Portion size</p>
          <PortionSelector value={portionSize} onChange={setPortionSize} />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            onClick={handleAnalyze}
            disabled={!resized || analyzing}
            className="font-display w-full rounded-full bg-coral py-3 font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
          >
            {analyzing ? "Analyzing…" : "Estimate macros"}
          </button>
        </>
      )}
    </div>
  );
}
