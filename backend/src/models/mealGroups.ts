export const MEAL_GROUPS = [
  'bread', 'dairy', 'fruit', 'protein', 'staple', 'vegetable', 'legume', 'side',
] as const;

export type MealGroup = (typeof MEAL_GROUPS)[number];
