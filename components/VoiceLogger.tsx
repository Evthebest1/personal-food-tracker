"use client";

import { useSpeechRecognition } from "@/lib/useSpeechRecognition";

export default function VoiceLogger({
  onTranscript,
}: {
  onTranscript: (text: string) => void;
}) {
  const { supported, listening, statusMessage, start } = useSpeechRecognition();

  if (!supported) return null;

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => start(onTranscript)}
        disabled={listening}
        className={`flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors ${
          listening ? "animate-pulse bg-red-400" : "bg-neutral-800"
        }`}
        aria-label="Record voice description"
      >
        🎙
      </button>
      {statusMessage && (
        <p className="max-w-[10rem] text-center text-[11px] text-neutral-400">
          {statusMessage}
        </p>
      )}
    </div>
  );
}
