import { CATEGORIES, type Category } from "./types";

export interface ExpenseFormValues {
  date: string;
  amount: string;
  category: Category | "";
  description: string;
}

export interface ExpenseFormErrors {
  date?: string;
  amount?: string;
  category?: string;
  description?: string;
}

const MAX_DESCRIPTION_LENGTH = 140;

export function validateExpenseForm(
  values: ExpenseFormValues
): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {};

  if (!values.date) {
    errors.date = "Date is required.";
  } else if (Number.isNaN(new Date(values.date).getTime())) {
    errors.date = "Enter a valid date.";
  } else if (values.date > new Date().toISOString().slice(0, 10)) {
    errors.date = "Date can't be in the future.";
  }

  if (!values.amount.trim()) {
    errors.amount = "Amount is required.";
  } else {
    const parsed = Number(values.amount);
    if (Number.isNaN(parsed)) {
      errors.amount = "Enter a valid number.";
    } else if (parsed <= 0) {
      errors.amount = "Amount must be greater than zero.";
    } else if (parsed > 1_000_000) {
      errors.amount = "Amount is too large.";
    }
  }

  if (!values.category || !CATEGORIES.includes(values.category)) {
    errors.category = "Select a category.";
  }

  if (!values.description.trim()) {
    errors.description = "Description is required.";
  } else if (values.description.trim().length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Keep description under ${MAX_DESCRIPTION_LENGTH} characters.`;
  }

  return errors;
}

export function hasErrors(errors: ExpenseFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}
