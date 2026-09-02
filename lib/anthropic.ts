import Anthropic from "@anthropic-ai/sdk";

// Master off switch for anything that spends Anthropic API tokens.
// Off unless AI_ENABLED is exactly "true", so an unset/missing env var costs nothing.
export const AI_ENABLED = process.env.AI_ENABLED === "true";

export const AI_OFF_MESSAGE =
  "AI estimation is turned off. Set AI_ENABLED=true to re-enable it.";

let client: Anthropic | undefined;

// A function, not a bare instance, so the switch cannot be bypassed:
// there is no way to obtain a client without passing this check.
export function anthropic() {
  if (!AI_ENABLED) throw new Error(AI_OFF_MESSAGE);
  if (!client) client = new Anthropic();
  return client;
}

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
