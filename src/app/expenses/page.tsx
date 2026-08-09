"use client";

import { useMemo, useState } from "react";
import { Plus, Download, Receipt, SearchX } from "lucide-react";
import { useExpenses } from "@/context/ExpensesContext";
import { useToast } from "@/context/ToastContext";
import { ExpenseFilters, type FilterState } from "@/components/expenses/ExpenseFilters";
import { ExpenseTable } from "@/components/expenses/ExpenseTable";
import { ExpenseFormModal } from "@/components/expenses/ExpenseFormModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { downloadCsv } from "@/lib/csv";
import { formatCurrency } from "@/lib/format";
import type { Expense, ExpenseInput, SortDirection, SortKey } from "@/lib/types";

const EMPTY_FILTERS: FilterState = { search: "", category: "All", from: "", to: "" };

export default function ExpensesPage() {
  const { expenses, isLoading, addExpense, updateExpense, deleteExpense, loadSampleData } =
    useExpenses();
  const { showToast } = useToast();

  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  }

  const filteredExpenses = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    let result = expenses.filter((e) => {
      if (search && !e.description.toLowerCase().includes(search)) return false;
      if (filters.category !== "All" && e.category !== filters.category) return false;
      if (filters.from && e.date < filters.from) return false;
      if (filters.to && e.date > filters.to) return false;
      return true;
    });

    result = [...result].sort((a, b) => {
      let comparison = 0;
      if (sortKey === "amount") comparison = a.amount - b.amount;
      else comparison = a[sortKey].localeCompare(b[sortKey]);
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [expenses, filters, sortKey, sortDirection]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  function openAddForm() {
    setEditingExpense(null);
    setIsFormOpen(true);
  }

  function openEditForm(expense: Expense) {
    setEditingExpense(expense);
    setIsFormOpen(true);
  }

  function handleFormSubmit(input: ExpenseInput) {
    if (editingExpense) {
      updateExpense(editingExpense.id, input);
      showToast("Expense updated.");
    } else {
      addExpense(input);
      showToast("Expense added.");
    }
    setIsFormOpen(false);
    setEditingExpense(null);
  }

  function handleConfirmDelete() {
    if (!deletingExpense) return;
    deleteExpense(deletingExpense.id);
    showToast("Expense deleted.");
    setDeletingExpense(null);
  }

  function handleExport() {
    if (filteredExpenses.length === 0) {
      showToast("Nothing to export.", "error");
      return;
    }
    downloadCsv(filteredExpenses);
    showToast(`Exported ${filteredExpenses.length} expense${filteredExpenses.length === 1 ? "" : "s"}.`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Expenses
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {filteredExpenses.length} expense{filteredExpenses.length === 1 ? "" : "s"} &middot;{" "}
            {formatCurrency(filteredTotal)} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAddForm}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--series-1)] px-3.5 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add expense
          </button>
        </div>
      </div>

      <div className="mb-4">
        <ExpenseFilters filters={filters} onChange={setFilters} />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No expenses yet"
          description="Add your first expense to start tracking your spending, or load sample data to explore the app."
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openAddForm}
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
      ) : filteredExpenses.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-6 w-6" />}
          title="No matching expenses"
          description="Try adjusting your search or filters."
          action={
            <button
              type="button"
              onClick={() => setFilters(EMPTY_FILTERS)}
              className="rounded-lg border border-black/10 px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <ExpenseTable
          expenses={filteredExpenses}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          onEdit={openEditForm}
          onDelete={setDeletingExpense}
        />
      )}

      <ExpenseFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        editingExpense={editingExpense}
      />

      <ConfirmDialog
        isOpen={deletingExpense !== null}
        title="Delete expense?"
        description={
          deletingExpense
            ? `This will permanently delete "${deletingExpense.description}" (${formatCurrency(
                deletingExpense.amount
              )}). This can't be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingExpense(null)}
      />
    </div>
  );
}
