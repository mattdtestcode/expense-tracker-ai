"use client";

import { Search, X } from "lucide-react";
import { CATEGORIES, type Category } from "@/lib/types";

export interface FilterState {
  search: string;
  category: Category | "All";
  from: string;
  to: string;
}

interface ExpenseFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const inputClass =
  "w-full rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40 dark:border-white/10";

export function ExpenseFilters({ filters, onChange }: ExpenseFiltersProps) {
  const isActive =
    filters.search || filters.category !== "All" || filters.from || filters.to;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-black/[0.06] bg-[var(--surface-1)] p-4 dark:border-white/[0.08] sm:flex-row sm:items-center sm:flex-wrap">
      <div className="relative flex-1 min-w-[180px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
        <input
          type="text"
          placeholder="Search description…"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          className={`${inputClass} pl-9`}
          aria-label="Search expenses by description"
        />
      </div>

      <select
        value={filters.category}
        onChange={(e) =>
          onChange({ ...filters, category: e.target.value as Category | "All" })
        }
        className={`${inputClass} sm:w-44`}
        aria-label="Filter by category"
      >
        <option value="All">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <input
          type="date"
          value={filters.from}
          onChange={(e) => onChange({ ...filters, from: e.target.value })}
          className={`${inputClass} sm:w-40`}
          aria-label="From date"
        />
        <span className="text-sm text-[var(--text-secondary)]">to</span>
        <input
          type="date"
          value={filters.to}
          onChange={(e) => onChange({ ...filters, to: e.target.value })}
          className={`${inputClass} sm:w-40`}
          aria-label="To date"
        />
      </div>

      {isActive && (
        <button
          type="button"
          onClick={() => onChange({ search: "", category: "All", from: "", to: "" })}
          className="flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </button>
      )}
    </div>
  );
}
