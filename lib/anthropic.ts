import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic();

export const ESTIMATION_MODEL = "claude-opus-4-8";

export const NUTRITION_SCHEMA = {
  type: "object",
  properties: {
    description: { type: "string" },
    calories: { type: "number" },
    protein_g: { type: "number" },
    carbs_g: { type: "number" },
    fat_g: { type: "number" },
  },
  required: ["description", "calories", "protein_g", "carbs_g", "fat_g"],
  additionalProperties: false,
} as const;

export type NutritionEstimate = {
  description: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};
