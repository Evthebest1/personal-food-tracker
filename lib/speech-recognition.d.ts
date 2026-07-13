// Minimal Web Speech API types — not part of TypeScript's default DOM lib.
interface SpeechRecognitionResultItem {
  transcript: string;
}
interface SpeechRecognitionResultItemList {
  [index: number]: { [index: number]: SpeechRecognitionResultItem };
  length: number;
}
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultItemList;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
interface Window {
  SpeechRecognition?: new () => SpeechRecognition;
  webkitSpeechRecognition?: new () => SpeechRecognition;
}
