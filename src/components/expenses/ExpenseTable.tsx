"use client";

import { ArrowUp, ArrowDown, ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import type { Expense, SortDirection, SortKey } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryBadge } from "@/components/ui/CategoryBadge";

interface ExpenseTableProps {
  expenses: Expense[];
  sortKey: SortKey;
  sortDirection: SortDirection;
  onSort: (key: SortKey) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

const COLUMNS: Array<{ key: SortKey; label: string; align?: "right" }> = [
  { key: "date", label: "Date" },
  { key: "category", label: "Category" },
  { key: "description", label: "Description" },
  { key: "amount", label: "Amount", align: "right" },
];

function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />;
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5" />
  );
}

export function ExpenseTable({
  expenses,
  sortKey,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
}: ExpenseTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-black/[0.06] bg-[var(--surface-1)] dark:border-white/[0.08]">
      {/* Desktop table */}
      <table className="hidden w-full text-sm md:table">
        <thead>
          <tr className="border-b border-black/[0.06] text-left text-xs uppercase tracking-wide text-[var(--text-secondary)] dark:border-white/[0.08]">
            {COLUMNS.map((col) => (
              <th key={col.key} className={col.align === "right" ? "text-right" : "text-left"}>
                <button
                  type="button"
                  onClick={() => onSort(col.key)}
                  className={`flex items-center gap-1 px-4 py-3 font-medium hover:text-[var(--text-primary)] ${
                    col.align === "right" ? "ml-auto flex-row-reverse" : ""
                  }`}
                >
                  {col.label}
                  <SortIcon active={sortKey === col.key} direction={sortDirection} />
                </button>
              </th>
            ))}
            <th className="w-24 px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr
              key={expense.id}
              className="group border-b border-black/[0.04] last:border-0 hover:bg-black/[0.015] dark:border-white/[0.05] dark:hover:bg-white/[0.02]"
            >
              <td className="whitespace-nowrap px-4 py-3 text-[var(--text-primary)]">
                {formatDate(expense.date)}
              </td>
              <td className="px-4 py-3">
                <CategoryBadge category={expense.category} />
              </td>
              <td className="px-4 py-3 text-[var(--text-primary)]">{expense.description}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-[var(--text-primary)]">
                {formatCurrency(expense.amount)}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => onEdit(expense)}
                    aria-label={`Edit ${expense.description}`}
                    className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-black/[0.05] hover:text-[var(--text-primary)] dark:hover:bg-white/[0.08]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(expense)}
                    aria-label={`Delete ${expense.description}`}
                    className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile cards */}
      <ul className="divide-y divide-black/[0.05] md:hidden dark:divide-white/[0.06]">
        {expenses.map((expense) => (
          <li key={expense.id} className="flex items-start justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-[var(--text-primary)]">
                {expense.description}
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>{formatDate(expense.date)}</span>
                <span>&middot;</span>
                <CategoryBadge category={expense.category} />
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                {formatCurrency(expense.amount)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(expense)}
                  aria-label={`Edit ${expense.description}`}
                  className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(expense)}
                  aria-label={`Delete ${expense.description}`}
                  className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
