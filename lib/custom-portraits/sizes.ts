import {
  calculatePortraitEstimate,
  type PortraitEstimate,
  type PortraitType,
} from "./pricing";

export type SizePreset = { label: string; hint: string; width: number; height: number };

/** Ready sizes, smallest first. Listed upright; the visitor can turn them. */
export const SIZE_PRESETS: SizePreset[] = [
  { label: '12" x 12"', hint: "Desk, shelf or small wall", width: 12, height: 12 },
  { label: '16" x 20"', hint: "Bedroom or hallway", width: 16, height: 20 },
  { label: '18" x 24"', hint: "Living room or a gift that stands out", width: 18, height: 24 },
  { label: '24" x 36"', hint: "Above a sofa or bed", width: 24, height: 36 },
];

export type WhoId = "one" | "baby" | "two" | "few" | "many";

// `people` is the number the face estimate is worked out for: the top of the
// range, so a bigger group never gets an optimistic answer.
export const WHO_OPTIONS: Array<{ id: WhoId; label: string; type: PortraitType; people: number }> = [
  { id: "one", label: "One person", type: "single", people: 1 },
  { id: "two", label: "Two people", type: "couple", people: 2 },
  { id: "few", label: "3 or 4 people", type: "family", people: 4 },
  { id: "many", label: "5 or 6 people", type: "family", people: 6 },
  { id: "baby", label: "A baby", type: "baby", people: 1 },
];

export type PlaceId = "desk" | "bedroom" | "living" | "sofa";

export const PLACE_OPTIONS: Array<{ id: PlaceId; label: string; presetIndex: number; reason: string }> = [
  { id: "desk", label: "Desk or shelf", presetIndex: 0, reason: "It fits a desk or shelf without crowding it." },
  { id: "bedroom", label: "Bedroom or hallway", presetIndex: 1, reason: "It suits a wall you see from a few feet away." },
  { id: "living", label: "Living room wall", presetIndex: 2, reason: "It's big enough to notice from across the room." },
  { id: "sofa", label: "Above the sofa", presetIndex: 3, reason: "It has the scale to hold the wall above a sofa." },
];

export type BudgetId = "8500" | "12500" | "20000" | "any";

export const BUDGET_OPTIONS: Array<{ id: BudgetId; label: string; max: number }> = [
  { id: "8500", label: "Up to ₹8,500", max: 8500 },
  { id: "12500", label: "Up to ₹12,500", max: 12500 },
  { id: "20000", label: "Up to ₹20,000", max: 20000 },
  { id: "any", label: "I'm flexible", max: Infinity },
];

/**
 * Rough height of each painted face, in inches, for a head-and-shoulders
 * portrait with everyone side by side. A head takes at most 40% of the canvas
 * height, and each person needs about one and a half head-heights of width.
 */
export const getFaceInches = (width: number, height: number, people: number) =>
  Math.min(height * 0.4, width / (people * 1.5 + 0.5));

/** Below this, eyes and expressions lose detail when painted by hand. */
export const CLEAR_FACE_INCHES = 2.5;

export type SizeOption = {
  width: number;
  height: number;
  faceInches: number;
  estimate: PortraitEstimate;
};

export type PortraitMatch = {
  type: PortraitType;
  pick: SizeOption;
  smaller: SizeOption | null;
  larger: SizeOption | null;
  reasons: string[];
  /** An honest trade-off worth knowing before ordering. */
  caution: string | null;
};

export const matchPortrait = (
  whoId: WhoId,
  placeId: PlaceId,
  budgetId: BudgetId,
  discountPercent = 0
): PortraitMatch => {
  const who = WHO_OPTIONS.find((option) => option.id === whoId) ?? WHO_OPTIONS[0];
  const place = PLACE_OPTIONS.find((option) => option.id === placeId) ?? PLACE_OPTIONS[0];
  const budget = BUDGET_OPTIONS.find((option) => option.id === budgetId)?.max ?? Infinity;
  const wide = who.people > 1;

  const options = SIZE_PRESETS.flatMap((preset): SizeOption[] => {
    // Two or more people sit better on a wide canvas.
    const width = wide ? preset.height : preset.width;
    const height = wide ? preset.width : preset.height;
    const estimate = calculatePortraitEstimate({
      portraitType: who.type,
      widthInches: width,
      heightInches: height,
      discountPercent,
    });
    return estimate ? [{ width, height, estimate, faceInches: getFaceInches(width, height, who.people) }] : [];
  });

  // The size for the spot, or the next one up that keeps faces clear.
  let wanted = place.presetIndex;
  while (wanted < options.length - 1 && options[wanted].faceInches < CLEAR_FACE_INCHES) wanted += 1;

  // Then down to the largest that the budget covers, or the smallest we make.
  let index = wanted;
  while (index > 0 && options[index].estimate.estimatedPrice > budget) index -= 1;

  const pick = options[index];
  const overBudget = pick.estimate.estimatedPrice > budget;
  const reasons = [
    who.people === 1
      ? `The face will be about ${formatInches(pick.faceInches)} tall.`
      : `Each face will be about ${formatInches(pick.faceInches)} tall.`,
  ];
  if (index === place.presetIndex) reasons.push(place.reason);
  else if (index > place.presetIndex) reasons.push("We went a size up from your spot so every face stays clear.");
  if (budget !== Infinity && !overBudget) reasons.push("It stays within your budget.");

  let caution: string | null = null;
  if (overBudget) {
    caution = "This is our smallest ready size, and it's a little over your budget.";
  } else if (pick.faceInches < CLEAR_FACE_INCHES) {
    caution = "Faces will be small at this size. One size up will show more expression.";
  } else if (index < place.presetIndex) {
    caution = "It will look modest in that spot. A larger size would fill the wall better.";
  }

  return {
    type: who.type,
    pick,
    smaller: options[index - 1] ?? null,
    larger: options[index + 1] ?? null,
    reasons,
    caution,
  };
};

/** Nearest half inch: the estimate isn't precise enough to claim more. */
export const formatInches = (value: number) => {
  const rounded = Math.round(value * 2) / 2;
  return `${rounded} ${rounded === 1 ? "inch" : "inches"}`;
};
