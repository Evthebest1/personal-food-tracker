"use client";

export type PortionSize = "small" | "medium" | "large";

const OPTIONS: { value: PortionSize; label: string }[] = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export default function PortionSelector({
  value,
  onChange,
}: {
  value: PortionSize;
  onChange: (value: PortionSize) => void;
}) {
  return (
    <div className="flex gap-2">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex-1 rounded-2xl py-2.5 text-sm font-medium transition-colors ${
            value === opt.value
              ? "bg-neutral-800 text-white"
              : "bg-neutral-100 text-neutral-600"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
