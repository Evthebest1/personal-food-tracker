import { NextRequest, NextResponse } from "next/server";
import {
  anthropic,
  AI_ENABLED,
  AI_OFF_MESSAGE,
  ESTIMATION_MODEL,
  NUTRITION_SCHEMA,
  parseNutritionEstimate,
} from "@/lib/anthropic";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { image_base64, media_type } = body;

  if (!image_base64 || !media_type) {
    return NextResponse.json(
      { error: "Missing image_base64 or media_type" },
      { status: 400 }
    );
  }

  if (!AI_ENABLED) {
    return NextResponse.json({ error: AI_OFF_MESSAGE }, { status: 503 });
  }

  try {
    const response = await anthropic().messages.create({
      model: ESTIMATION_MODEL,
      max_tokens: 1024,
      output_config: {
        format: { type: "json_schema", schema: NUTRITION_SCHEMA },
      },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type,
                data: image_base64,
              },
            },
            {
              type: "text",
              text:
                `You are estimating nutrition from a photo of a meal. Before giving numbers, ` +
                `use the "reasoning" field to think it through:\n` +
                `1. Identify every distinct food/drink item visible, including sauces, dressings, ` +
                `oil, butter, or breading that add calories but aren't a distinct "item".\n` +
                `2. Judge scale from reference objects in frame — a standard dinner plate is ` +
                `~26-28cm, a fork ~19cm, a hand ~18cm palm — to size the plate/bowl and estimate ` +
                `volume or weight per item.\n` +
                `3. Account for cooking method (fried/sautéed food absorbs oil not visible as a ` +
                `separate layer; grilled/steamed does not).\n` +
                `4. Estimate calories and macros per item using typical nutrition data for that ` +
                `food, then sum across items.\n` +
                `Then fill "description" with a short summary of the meal, and give the total ` +
                `calories, protein_g, carbs_g, and fat_g for everything visible in the photo.`,
            },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json(
        { error: "Claude couldn't analyze this photo — try describing it instead." },
        { status: 422 }
      );
    }

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json({ error: "No estimate returned" }, { status: 500 });
    }

    const estimate = parseNutritionEstimate(textBlock.text);
    return NextResponse.json({ estimate, raw: estimate });
  } catch (err) {
    console.error("Photo estimation failed:", err);
    return NextResponse.json(
      { error: "Estimation failed — try describing the meal instead." },
      { status: 500 }
    );
  }
}
