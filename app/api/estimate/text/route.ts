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
  const { description } = body;

  if (!description || typeof description !== "string") {
    return NextResponse.json({ error: "Missing description" }, { status: 400 });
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
          content:
            `Estimate calories, protein, carbs, and fat for this meal description: ` +
            `"${description}". Before giving numbers, use the "reasoning" field to break ` +
            `the meal into its components (including likely oil, sauce, or dressing implied ` +
            `by the description), estimate a typical portion for each, and sum them. Then ` +
            `give a short description of the meal in your response.`,
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json(
        { error: "Claude couldn't estimate this — try rephrasing." },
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
    console.error("Text estimation failed:", err);
    return NextResponse.json(
      { error: "Estimation failed — try entering the numbers manually." },
      { status: 500 }
    );
  }
}
