import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Expense } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryBadge } from "@/components/ui/CategoryBadge";

export function RecentExpenses({ expenses }: { expenses: Expense[] }) {
  const recent = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="rounded-xl border border-black/[0.06] bg-[var(--surface-1)] p-5 dark:border-white/[0.08]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent expenses</h2>
        <Link
          href="/expenses"
          className="flex items-center gap-1 text-xs font-medium text-[var(--series-1)] hover:opacity-80"
        >
          View all
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
        {recent.map((expense) => (
          <li key={expense.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                {expense.description}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xs text-[var(--text-secondary)]">{formatDate(expense.date)}</span>
                <CategoryBadge category={expense.category} />
              </div>
            </div>
            <span className="shrink-0 text-sm font-semibold tabular-nums text-[var(--text-primary)]">
              {formatCurrency(expense.amount)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
