"use client";

import { useMemo, useState } from "react";
import { Wallet, CalendarDays, Trophy, Receipt as ReceiptIcon, Plus, Sparkles, Download } from "lucide-react";
import { useExpenses } from "@/context/ExpensesContext";
import { useToast } from "@/context/ToastContext";
import { StatTile } from "@/components/dashboard/StatTile";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { CategoryBreakdownChart } from "@/components/dashboard/CategoryBreakdownChart";
import { MonthlyTrendChart } from "@/components/dashboard/MonthlyTrendChart";
import { RecentExpenses } from "@/components/dashboard/RecentExpenses";
import { ExpenseFormModal } from "@/components/expenses/ExpenseFormModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { categoryVar } from "@/lib/categories";
import { downloadCsv } from "@/lib/csv";
import { formatCurrency, monthKeyOf } from "@/lib/format";
import {
  categoryTotals,
  currentMonthKey,
  monthlyTrend,
  percentChange,
  previousMonthKey,
  sumAmounts,
  topCategory,
} from "@/lib/stats";
import type { ExpenseInput } from "@/lib/types";

export default function DashboardPage() {
  const { expenses, isLoading, addExpense, loadSampleData } = useExpenses();
  const { showToast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const stats = useMemo(() => {
    const thisMonth = currentMonthKey();
    const lastMonth = previousMonthKey(thisMonth);

    const thisMonthExpenses = expenses.filter((e) => monthKeyOf(e.date) === thisMonth);
    const lastMonthExpenses = expenses.filter((e) => monthKeyOf(e.date) === lastMonth);

    const total = sumAmounts(expenses);
    const thisMonthTotal = sumAmounts(thisMonthExpenses);
    const lastMonthTotal = sumAmounts(lastMonthExpenses);

    const monthScopedExpenses = thisMonthExpenses.length > 0 ? thisMonthExpenses : expenses;
    const breakdownScope = thisMonthExpenses.length > 0 ? "this month" : "all time";

    const top = topCategory(monthScopedExpenses);
    const avgPerExpense =
      monthScopedExpenses.length > 0 ? sumAmounts(monthScopedExpenses) / monthScopedExpenses.length : 0;

    return {
      total,
      thisMonthTotal,
      delta: percentChange(thisMonthTotal, lastMonthTotal),
      top,
      avgPerExpense,
      breakdown: categoryTotals(monthScopedExpenses),
      breakdownScope,
      trend: monthlyTrend(expenses, 6),
    };
  }, [expenses]);

  function handleAddExpense(input: ExpenseInput) {
    addExpense(input);
    showToast("Expense added.");
    setIsFormOpen(false);
  }

  function handleExport() {
    if (expenses.length === 0) {
      showToast("Nothing to export.", "error");
      return;
    }
    downloadCsv(expenses);
    showToast(`Exported ${expenses.length} expense${expenses.length === 1 ? "" : "s"}.`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Your spending at a glance.</p>
        </div>
        {!isLoading && expenses.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
            >
              <Download className="h-4 w-4" />
              Export Data
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--series-1)] px-3.5 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Add expense
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Welcome to Clarity"
          description="Add your first expense to see your spending summary and trends here, or load sample data to explore the dashboard."
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(true)}
                className="rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                Add expense
              </button>
              <button
                type="button"
                onClick={() => {
                  loadSampleData();
                  showToast("Sample data loaded.");
                }}
                className="rounded-lg border border-black/10 px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
              >
                Load sample data
              </button>
            </div>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile
              label="Total spending"
              value={formatCurrency(stats.total)}
              icon={<Wallet className="h-4 w-4" />}
              subtext="All time"
            />
            <StatTile
              label="This month"
              value={formatCurrency(stats.thisMonthTotal)}
              icon={<CalendarDays className="h-4 w-4" />}
              delta={{ value: stats.delta, goodDirection: "down", periodLabel: "last month" }}
            />
            <StatTile
              label="Top category"
              value={stats.top ? stats.top.category : "—"}
              icon={<Trophy className="h-4 w-4" />}
              accentVar={stats.top ? categoryVar(stats.top.category) : undefined}
              subtext={stats.top ? formatCurrency(stats.top.total) : "No data yet"}
            />
            <StatTile
              label="Avg per expense"
              value={formatCurrency(stats.avgPerExpense)}
              icon={<ReceiptIcon className="h-4 w-4" />}
              subtext={stats.breakdownScope === "this month" ? "This month" : "All time"}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <ChartCard
                title="Spending by category"
                subtitle={stats.breakdownScope === "this month" ? "This month" : "All time"}
              >
                <CategoryBreakdownChart data={stats.breakdown} />
              </ChartCard>
            </div>
            <div className="lg:col-span-3">
              <ChartCard title="Monthly trend" subtitle="Last 6 months">
                <MonthlyTrendChart data={stats.trend} />
              </ChartCard>
            </div>
          </div>

          <div className="mt-4">
            <RecentExpenses expenses={expenses} />
          </div>
        </>
      )}

      <ExpenseFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleAddExpense}
        editingExpense={null}
      />
    </div>
  );
}
