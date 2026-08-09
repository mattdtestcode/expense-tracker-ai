import {
  UtensilsCrossed,
  Car,
  Clapperboard,
  ShoppingBag,
  Receipt,
  CircleEllipsis,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "./types";

// Categorical palette slots — fixed order, validated for CVD-safety.
// See dataviz skill references/palette.md. Never reorder or add ad-hoc hues.
export const CATEGORY_SLOT: Record<Category, number> = {
  Food: 1,
  Transportation: 2,
  Entertainment: 3,
  Shopping: 4,
  Bills: 5,
  Other: 6,
};

export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  Food: UtensilsCrossed,
  Transportation: Car,
  Entertainment: Clapperboard,
  Shopping: ShoppingBag,
  Bills: Receipt,
  Other: CircleEllipsis,
};

export function categoryVar(category: Category): string {
  return `var(--series-${CATEGORY_SLOT[category]})`;
}
