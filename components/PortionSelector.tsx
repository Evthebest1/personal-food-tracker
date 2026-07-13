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
          className={`flex-1 rounded-full py-2.5 text-sm font-medium transition-all ${
            value === opt.value
              ? "bg-coral text-white"
              : "bg-neutral-100 text-neutral-600"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
