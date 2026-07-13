import { useCallback, useRef, useState } from "react";

const SILENT_FAILURE_TIMEOUT_MS = 9000;

export function useSpeechRecognition() {
  const [listening, setListening] = useState(false);
  const [supported] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const start = useCallback((onTranscript: (text: string) => void) => {
    if (!supported) return;
    const SpeechRecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    const clearSilentFailureTimer = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    recognition.onresult = (event) => {
      clearSilentFailureTimer();
      const transcript = event.results[0][0].transcript;
      onTranscript(transcript);
      setListening(false);
    };

    recognition.onerror = (event) => {
      clearSilentFailureTimer();
      setListening(false);
      if (event.error === "not-allowed") {
        setStatusMessage("Microphone access denied — type it in below instead.");
      } else if (event.error === "no-speech") {
        setStatusMessage(null);
      } else {
        setStatusMessage("Didn't catch that — type it in below instead.");
      }
    };

    recognition.onend = () => {
      clearSilentFailureTimer();
      setListening(false);
    };

    setStatusMessage(null);
    setListening(true);
    recognition.start();

    // iOS Safari can fail silently (no onresult, no onerror) — guard against
    // the mic staying "listening" forever with nothing ever happening.
    timeoutRef.current = setTimeout(() => {
      recognition.stop();
      setListening(false);
      setStatusMessage("Didn't catch that — type it in below instead.");
    }, SILENT_FAILURE_TIMEOUT_MS);
  }, [supported]);

  return { supported, listening, statusMessage, start };
}
