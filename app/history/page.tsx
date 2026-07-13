"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDisplayDate } from "@/lib/date";
import { Totals } from "@/lib/types";

type DaySummary = {
  entry_date: string;
  entry_count: number;
  totals: Totals;
};

export default function HistoryPage() {
  const [days, setDays] = useState<DaySummary[] | null>(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      const res = await fetch("/api/history");
      const json = await res.json();
      if (!ignore) setDays(json.days ?? []);
    })();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pt-8">
      <h1 className="font-display mb-6 text-center text-xl font-semibold text-neutral-700">
        History
      </h1>

      {days === null ? (
        <p className="text-center text-neutral-400">Loading…</p>
      ) : days.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-center text-sm text-neutral-400">
          No days logged yet — head to the Log tab to get started.
        </p>
      ) : (
        <ul className="space-y-2">
          {days.map((day) => (
            <li key={day.entry_date}>
              <Link
                href={`/history/${day.entry_date}`}
                className="flex items-center justify-between rounded-2xl bg-white p-4 transition-colors active:bg-coral-soft"
              >
                <div>
                  <p className="font-display font-semibold text-neutral-800">
                    {formatDisplayDate(day.entry_date)}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {day.entry_count} {day.entry_count === 1 ? "meal" : "meals"}
                  </p>
                </div>
                <p className="font-display font-semibold text-coral">
                  {Math.round(day.totals.calories)} cal
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
