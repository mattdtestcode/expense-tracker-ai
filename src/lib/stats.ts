import { CATEGORIES, type Category, type Expense } from "./types";
import { monthKeyOf, todayISO } from "./format";

export function sumAmounts(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function currentMonthKey(): string {
  return monthKeyOf(todayISO());
}

export function previousMonthKey(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  date.setMonth(date.getMonth() - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function percentChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / previous) * 100;
}

export function categoryTotals(expenses: Expense[]): Array<{ category: Category; total: number }> {
  const totals = new Map<Category, number>();
  for (const category of CATEGORIES) totals.set(category, 0);
  for (const e of expenses) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  return CATEGORIES.map((category) => ({ category, total: totals.get(category) ?? 0 })).filter(
    (c) => c.total > 0
  );
}

export function topCategory(expenses: Expense[]): { category: Category; total: number } | null {
  const totals = categoryTotals(expenses);
  if (totals.length === 0) return null;
  return totals.reduce((max, c) => (c.total > max.total ? c : max), totals[0]);
}

/** Last `count` calendar months ending at the current month, zero-filled. */
export function monthlyTrend(
  expenses: Expense[],
  count = 6
): Array<{ monthKey: string; total: number }> {
  const keys: string[] = [];
  let key = currentMonthKey();
  for (let i = 0; i < count; i++) {
    keys.unshift(key);
    key = previousMonthKey(key);
  }
  const totals = new Map<string, number>(keys.map((k) => [k, 0]));
  for (const e of expenses) {
    const monthKey = monthKeyOf(e.date);
    if (totals.has(monthKey)) {
      totals.set(monthKey, (totals.get(monthKey) ?? 0) + e.amount);
    }
  }
  return keys.map((monthKey) => ({ monthKey, total: totals.get(monthKey) ?? 0 }));
}
