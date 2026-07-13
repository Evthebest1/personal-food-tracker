import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic();

export const ESTIMATION_MODEL = "claude-opus-4-8";

export const NUTRITION_SCHEMA = {
  type: "object",
  properties: {
    reasoning: { type: "string" },
    description: { type: "string" },
    calories: { type: "number" },
    protein_g: { type: "number" },
    carbs_g: { type: "number" },
    fat_g: { type: "number" },
  },
  required: [
    "reasoning",
    "description",
    "calories",
    "protein_g",
    "carbs_g",
    "fat_g",
  ],
  additionalProperties: false,
} as const;

export type NutritionEstimate = {
  description: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

type NutritionEstimateRaw = NutritionEstimate & { reasoning: string };

// Schema puts `reasoning` first so the model reasons through scale cues and
// components before committing to numbers — the reasoning itself is never
// shown to the user, so strip it before the estimate leaves the server.
export function parseNutritionEstimate(json: string): NutritionEstimate {
  const raw: NutritionEstimateRaw = JSON.parse(json);
  const { description, calories, protein_g, carbs_g, fat_g } = raw;
  return { description, calories, protein_g, carbs_g, fat_g };
}
