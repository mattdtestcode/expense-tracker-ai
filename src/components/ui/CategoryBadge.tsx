import { CATEGORY_ICON, categoryVar } from "@/lib/categories";
import type { Category } from "@/lib/types";

export function CategoryBadge({ category }: { category: Category }) {
  const Icon = CATEGORY_ICON[category];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-black/[0.02] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] dark:border-white/[0.08] dark:bg-white/[0.03]"
    >
      <Icon className="h-3.5 w-3.5" style={{ color: categoryVar(category) }} />
      {category}
    </span>
  );
}
