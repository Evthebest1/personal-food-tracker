export type FoodEntry = {
  id: string;
  entry_date: string;
  entry_time: string;
  source: "photo" | "voice" | "text" | "manual";
  description: string;
  portion_size: "small" | "medium" | "large" | null;
  photo_storage_path: string | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  was_edited: boolean;
};

export type ExerciseEntry = {
  id: string;
  entry_date: string;
  entry_time: string;
  description: string;
  duration_minutes: number | null;
};

export type DailyTargets = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export type Totals = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export function sumTotals(entries: FoodEntry[]): Totals {
  return entries.reduce(
    (acc, e) => ({
      calories: acc.calories + Number(e.calories),
      protein_g: acc.protein_g + Number(e.protein_g),
      carbs_g: acc.carbs_g + Number(e.carbs_g),
      fat_g: acc.fat_g + Number(e.fat_g),
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }
  );
}
