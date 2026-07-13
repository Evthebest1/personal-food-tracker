"use client";

type ProgressRingProps = {
  value: number;
  target: number;
  size: number;
  strokeWidth: number;
  color: string;
  trackColor?: string;
  label?: string;
  centerText?: string;
};

export default function ProgressRing({
  value,
  target,
  size,
  strokeWidth,
  color,
  trackColor = "#EEEEEE",
  label,
  centerText,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = target > 0 ? Math.min(value / target, 1) : 0;
  const offset = circumference * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.6s ease-out" }}
          />
        </svg>
        {centerText && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold text-neutral-800">
              {centerText}
            </span>
          </div>
        )}
      </div>
      {label && <span className="text-xs text-neutral-500">{label}</span>}
    </div>
  );
}
