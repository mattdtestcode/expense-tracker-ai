"use client";

import { CATEGORIES, type Category } from "@/lib/types";
import { CATEGORY_ICON, categoryVar } from "@/lib/categories";

interface CategoryPickerProps {
  selected: Category[];
  onChange: (categories: Category[]) => void;
}

export function CategoryPicker({ selected, onChange }: CategoryPickerProps) {
  const selectedSet = new Set(selected);
  const allSelected = selectedSet.size === CATEGORIES.length;

  function toggle(category: Category) {
    if (selectedSet.has(category)) {
      onChange(selected.filter((c) => c !== category));
    } else {
      onChange([...selected, category]);
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text-primary)]">Categories</span>
        <button
          type="button"
          onClick={() => onChange(allSelected ? [] : [...CATEGORIES])}
          className="text-xs font-medium text-[var(--series-1)] hover:underline"
        >
          {allSelected ? "Clear all" : "Select all"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICON[category];
          const isSelected = selectedSet.has(category);
          return (
            <button
              key={category}
              type="button"
              onClick={() => toggle(category)}
              aria-pressed={isSelected}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-transparent bg-[var(--series-1)]/10 text-[var(--text-primary)] ring-1 ring-[var(--series-1)]/40"
                  : "border-black/10 text-[var(--text-secondary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
              }`}
            >
              <Icon
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: isSelected ? categoryVar(category) : undefined }}
              />
              <span className="truncate">{category}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
