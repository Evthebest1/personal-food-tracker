import { NextRequest, NextResponse } from "next/server";
import { ImageResponse } from "next/og";
import { supabaseServer } from "@/lib/supabase";
import { sumTotals, FoodEntry } from "@/lib/types";
import { formatDisplayDate } from "@/lib/date";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params;
  const force = request.nextUrl.searchParams.get("force") === "1";
  const supabase = supabaseServer();

  if (!force) {
    const { data: cached } = await supabase
      .from("trading_cards")
      .select("image_storage_path")
      .eq("entry_date", date)
      .single();
    if (cached) {
      const { data } = supabase.storage
        .from("trading-cards")
        .getPublicUrl(cached.image_storage_path);
      return NextResponse.redirect(data.publicUrl);
    }
  }

  const { data: entries } = await supabase
    .from("food_entries")
    .select("*")
    .eq("entry_date", date);

  const totals = sumTotals((entries ?? []) as FoodEntry[]);

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#FAFAF7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, color: "#2B2620" }}>
          {formatDisplayDate(date)}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 96,
            fontWeight: 700,
            color: "#FF6B4A",
            marginTop: 20,
          }}
        >
          {Math.round(totals.calories)} cal
        </div>
        <div style={{ display: "flex", gap: 48, marginTop: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#3AB6A6" }}>
              {Math.round(totals.protein_g)}g
            </div>
            <div style={{ display: "flex", fontSize: 20, color: "#2B2620" }}>protein</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#FFB84D" }}>
              {Math.round(totals.carbs_g)}g
            </div>
            <div style={{ display: "flex", fontSize: 20, color: "#2B2620" }}>carbs</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#8C7AE6" }}>
              {Math.round(totals.fat_g)}g
            </div>
            <div style={{ display: "flex", fontSize: 20, color: "#2B2620" }}>fat</div>
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080 }
  );

  const buffer = Buffer.from(await image.arrayBuffer());
  const path = `${date}.png`;
  await supabase.storage
    .from("trading-cards")
    .upload(path, buffer, { contentType: "image/png", upsert: true });
  await supabase.from("trading_cards").upsert(
    {
      entry_date: date,
      image_storage_path: path,
      totals_snapshot: totals,
      generated_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "entry_date" }
  );

  const { data: publicUrl } = supabase.storage.from("trading-cards").getPublicUrl(path);
  return NextResponse.redirect(publicUrl.publicUrl);
}
