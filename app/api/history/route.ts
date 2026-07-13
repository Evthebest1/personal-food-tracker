import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { sumTotals, FoodEntry } from "@/lib/types";

export async function GET() {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("food_entries")
    .select("*")
    .order("entry_date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const entries = (data ?? []) as FoodEntry[];
  const byDate = new Map<string, FoodEntry[]>();
  for (const entry of entries) {
    const list = byDate.get(entry.entry_date) ?? [];
    list.push(entry);
    byDate.set(entry.entry_date, list);
  }

  const days = Array.from(byDate.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([entry_date, dayEntries]) => ({
      entry_date,
      entry_count: dayEntries.length,
      totals: sumTotals(dayEntries),
    }));

  return NextResponse.json({ days });
}
