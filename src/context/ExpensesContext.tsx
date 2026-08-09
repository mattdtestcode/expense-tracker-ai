"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Expense, ExpenseInput } from "@/lib/types";
import { loadExpenses, saveExpenses } from "@/lib/storage";
import { generateSampleExpenses, withIds } from "@/lib/sampleData";

interface ExpensesContextValue {
  expenses: Expense[];
  isLoading: boolean;
  addExpense: (input: ExpenseInput) => void;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  loadSampleData: () => void;
  clearAll: () => void;
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setExpenses(loadExpenses());
    setIsLoading(false);
  }, []);

  const persist = useCallback((next: Expense[]) => {
    setExpenses(next);
    saveExpenses(next);
  }, []);

  const addExpense = useCallback(
    (input: ExpenseInput) => {
      const expense: Expense = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      persist([expense, ...expenses]);
    },
    [expenses, persist]
  );

  const updateExpense = useCallback(
    (id: string, input: ExpenseInput) => {
      persist(
        expenses.map((e) => (e.id === id ? { ...e, ...input } : e))
      );
    },
    [expenses, persist]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      persist(expenses.filter((e) => e.id !== id));
    },
    [expenses, persist]
  );

  const loadSampleData = useCallback(() => {
    persist([...withIds(generateSampleExpenses()), ...expenses]);
  }, [expenses, persist]);

  const clearAll = useCallback(() => {
    persist([]);
  }, [persist]);

  const value = useMemo(
    () => ({
      expenses,
      isLoading,
      addExpense,
      updateExpense,
      deleteExpense,
      loadSampleData,
      clearAll,
    }),
    [expenses, isLoading, addExpense, updateExpense, deleteExpense, loadSampleData, clearAll]
  );

  return (
    <ExpensesContext.Provider value={value}>
      {children}
    </ExpensesContext.Provider>
  );
}

export function useExpenses(): ExpensesContextValue {
  const ctx = useContext(ExpensesContext);
  if (!ctx) {
    throw new Error("useExpenses must be used within an ExpensesProvider");
  }
  return ctx;
}
