import { NextRequest, NextResponse } from "next/server";
import {
  anthropic,
  ESTIMATION_MODEL,
  NUTRITION_SCHEMA,
  NutritionEstimate,
} from "@/lib/anthropic";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { image_base64, media_type, portion_size } = body;

  if (!image_base64 || !media_type || !portion_size) {
    return NextResponse.json(
      { error: "Missing image_base64, media_type, or portion_size" },
      { status: 400 }
    );
  }

  try {
    const response = await anthropic.messages.create({
      model: ESTIMATION_MODEL,
      max_tokens: 500,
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
                `Portion size selected by the user: ${portion_size} (small/medium/large). ` +
                `Scale your calorie and macro estimate to reflect this portion relative to a ` +
                `typical single serving. Estimate calories, protein, carbs, fat, and give a ` +
                `short description of the meal.`,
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

    const estimate: NutritionEstimate = JSON.parse(textBlock.text);
    return NextResponse.json({ estimate, raw: estimate });
  } catch (err) {
    console.error("Photo estimation failed:", err);
    return NextResponse.json(
      { error: "Estimation failed — try describing the meal instead." },
      { status: 500 }
    );
  }
}
