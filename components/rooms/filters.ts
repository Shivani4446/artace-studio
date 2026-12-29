import type { RoomProductCard, RoomTheme } from "@/lib/rooms";

export type BudgetId = "any" | "under-8k" | "8k-15k" | "above-15k";

export const BUDGETS: Array<{ id: BudgetId; label: string; min: number; max: number }> = [
  { id: "any", label: "Any budget", min: 0, max: Infinity },
  { id: "under-8k", label: "Under ₹8,000", min: 0, max: 8000 },
  { id: "8k-15k", label: "₹8,000 to ₹15,000", min: 8000, max: 15000.01 },
  { id: "above-15k", label: "Above ₹15,000", min: 15000.01, max: Infinity },
];

export type ThemeId = "all" | RoomTheme;

export const THEMES: Array<{ id: ThemeId; label: string }> = [
  { id: "all", label: "All styles" },
  { id: "spiritual", label: "Spiritual" },
  { id: "abstract", label: "Abstract" },
  { id: "nature", label: "Nature & animals" },
  { id: "folk", label: "Indian folk art" },
];

export const matchesBudget = (product: RoomProductCard, budgetId: BudgetId) => {
  if (budgetId === "any") return true;
  const budget = BUDGETS.find((item) => item.id === budgetId);
  if (!budget || product.price === null) return false;
  return product.price >= budget.min && product.price < budget.max;
};

export const matchesTheme = (product: RoomProductCard, themeId: ThemeId) =>
  themeId === "all" || product.themes.includes(themeId);

export const STUDIO_WHATSAPP = "919657609102";

export const whatsappHref = (message: string) =>
  `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(message)}`;
