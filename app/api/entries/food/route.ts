import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const supabase = supabaseServer();

  let query = supabase
    .from("food_entries")
    .select("*")
    .order("entry_time", { ascending: true });

  if (date) query = query.eq("entry_date", date);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entries: data });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    entry_date,
    source,
    description,
    portion_size,
    calories,
    protein_g,
    carbs_g,
    fat_g,
    ai_raw_response,
    was_edited,
    image_base64,
    media_type,
  } = body;

  if (
    !entry_date ||
    !source ||
    !description ||
    calories == null ||
    protein_g == null ||
    carbs_g == null ||
    fat_g == null
  ) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = supabaseServer();

  let photo_storage_path: string | null = null;
  if (image_base64 && media_type) {
    const ext = media_type === "image/png" ? "png" : "jpg";
    const path = `${entry_date}/${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(image_base64, "base64");
    const { error: uploadError } = await supabase.storage
      .from("meal-photos")
      .upload(path, buffer, { contentType: media_type, upsert: false });
    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }
    photo_storage_path = path;
  }

  const { data, error } = await supabase
    .from("food_entries")
    .insert({
      entry_date,
      source,
      description,
      portion_size: portion_size ?? null,
      photo_storage_path,
      calories,
      protein_g,
      carbs_g,
      fat_g,
      ai_raw_response: ai_raw_response ?? null,
      was_edited: was_edited ?? false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entry: data }, { status: 201 });
}
