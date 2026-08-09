"use client";

import { Inbox } from "lucide-react";
import type { Expense } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryBadge } from "@/components/ui/CategoryBadge";

const PREVIEW_ROW_LIMIT = 6;

interface ExportPreviewTableProps {
  expenses: Expense[];
}

export function ExportPreviewTable({ expenses }: ExportPreviewTableProps) {
  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-black/10 px-4 py-8 text-center dark:border-white/10">
        <Inbox className="h-5 w-5 text-[var(--text-secondary)]" />
        <p className="text-sm text-[var(--text-secondary)]">
          No expenses match these filters. Adjust the date range or categories.
        </p>
      </div>
    );
  }

  const visible = expenses.slice(0, PREVIEW_ROW_LIMIT);
  const remaining = expenses.length - visible.length;

  return (
    <div className="overflow-hidden rounded-xl border border-black/[0.06] dark:border-white/[0.08]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-black/[0.06] bg-black/[0.02] text-left text-xs uppercase tracking-wide text-[var(--text-secondary)] dark:border-white/[0.08] dark:bg-white/[0.03]">
            <th className="px-3 py-2 font-medium">Date</th>
            <th className="px-3 py-2 font-medium">Category</th>
            <th className="px-3 py-2 text-right font-medium">Amount</th>
            <th className="px-3 py-2 font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((expense) => (
            <tr key={expense.id} className="border-b border-black/[0.04] last:border-0 dark:border-white/[0.05]">
              <td className="whitespace-nowrap px-3 py-2 text-[var(--text-primary)]">
                {formatDate(expense.date)}
              </td>
              <td className="px-3 py-2">
                <CategoryBadge category={expense.category} />
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-right font-medium tabular-nums text-[var(--text-primary)]">
                {formatCurrency(expense.amount)}
              </td>
              <td className="max-w-[160px] truncate px-3 py-2 text-[var(--text-primary)]">
                {expense.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {remaining > 0 && (
        <div className="border-t border-black/[0.06] bg-black/[0.02] px-3 py-2 text-center text-xs text-[var(--text-secondary)] dark:border-white/[0.08] dark:bg-white/[0.03]">
          + {remaining} more row{remaining === 1 ? "" : "s"} in the full export
        </div>
      )}
    </div>
  );
}
