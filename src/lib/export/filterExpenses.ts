import type { Expense } from "@/lib/types";
import type { ExportFilters } from "./types";

export function filterExpensesForExport(expenses: Expense[], filters: ExportFilters): Expense[] {
  const categorySet = new Set(filters.categories);
  return expenses
    .filter((e) => {
      if (filters.dateFrom && e.date < filters.dateFrom) return false;
      if (filters.dateTo && e.date > filters.dateTo) return false;
      if (!categorySet.has(e.category)) return false;
      return true;
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function sumExpenseAmounts(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}
