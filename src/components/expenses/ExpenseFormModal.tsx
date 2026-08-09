"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { CATEGORIES, type Category, type Expense, type ExpenseInput } from "@/lib/types";
import {
  validateExpenseForm,
  hasErrors,
  type ExpenseFormValues,
  type ExpenseFormErrors,
} from "@/lib/validation";
import { todayISO } from "@/lib/format";
import { CATEGORY_ICON, categoryVar } from "@/lib/categories";
import clsx from "clsx";

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: ExpenseInput) => void;
  editingExpense: Expense | null;
}

const EMPTY_VALUES: ExpenseFormValues = {
  date: todayISO(),
  amount: "",
  category: "",
  description: "",
};

export function ExpenseFormModal({
  isOpen,
  onClose,
  onSubmit,
  editingExpense,
}: ExpenseFormModalProps) {
  const [values, setValues] = useState<ExpenseFormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTouched(false);
    setErrors({});
    if (editingExpense) {
      setValues({
        date: editingExpense.date,
        amount: String(editingExpense.amount),
        category: editingExpense.category,
        description: editingExpense.description,
      });
    } else {
      setValues(EMPTY_VALUES);
    }
  }, [isOpen, editingExpense]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    const validationErrors = validateExpenseForm(values);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    onSubmit({
      date: values.date,
      amount: Number(values.amount),
      category: values.category as Category,
      description: values.description.trim(),
    });
  }

  const showError = (field: keyof ExpenseFormErrors) => touched && errors[field];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingExpense ? "Edit expense" : "Add expense"}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="date" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            Date
          </label>
          <input
            id="date"
            type="date"
            max={todayISO()}
            value={values.date}
            onChange={(e) => setValues((v) => ({ ...v, date: e.target.value }))}
            className={clsx(
              "w-full rounded-lg border bg-[var(--surface-1)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40",
              showError("date") ? "border-red-400" : "border-black/10 dark:border-white/10"
            )}
          />
          {showError("date") && <p className="mt-1 text-xs text-red-600">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-secondary)]">
              $
            </span>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={values.amount}
              onChange={(e) => setValues((v) => ({ ...v, amount: e.target.value }))}
              className={clsx(
                "w-full rounded-lg border bg-[var(--surface-1)] py-2 pl-7 pr-3 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40",
                showError("amount") ? "border-red-400" : "border-black/10 dark:border-white/10"
              )}
            />
          </div>
          {showError("amount") && <p className="mt-1 text-xs text-red-600">{errors.amount}</p>}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Category</span>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICON[category];
              const selected = values.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setValues((v) => ({ ...v, category }))}
                  className={clsx(
                    "flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors",
                    selected
                      ? "border-transparent bg-[var(--series-1)]/10 text-[var(--text-primary)] ring-2 ring-[var(--series-1)]"
                      : "border-black/10 text-[var(--text-secondary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
                  )}
                >
                  <Icon
                    className="h-4 w-4"
                    style={{ color: selected ? categoryVar(category) : undefined }}
                  />
                  {category}
                </button>
              );
            })}
          </div>
          {showError("category") && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            Description
          </label>
          <input
            id="description"
            type="text"
            placeholder="e.g. Groceries at Trader Joe's"
            value={values.description}
            onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
            className={clsx(
              "w-full rounded-lg border bg-[var(--surface-1)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40",
              showError("description") ? "border-red-400" : "border-black/10 dark:border-white/10"
            )}
          />
          {showError("description") && (
            <p className="mt-1 text-xs text-red-600">{errors.description}</p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-black/10 px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            {editingExpense ? "Save changes" : "Add expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
