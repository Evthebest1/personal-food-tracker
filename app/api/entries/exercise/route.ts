import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const supabase = supabaseServer();

  let query = supabase
    .from("exercise_entries")
    .select("*")
    .order("entry_time", { ascending: true });

  if (date) query = query.eq("entry_date", date);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entries: data });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { entry_date, description, duration_minutes } = body;

  if (!entry_date || !description) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("exercise_entries")
    .insert({
      entry_date,
      description,
      duration_minutes: duration_minutes ?? null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entry: data }, { status: 201 });
}
