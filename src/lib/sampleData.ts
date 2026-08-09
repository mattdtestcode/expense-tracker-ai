import type { Expense, ExpenseInput } from "./types";

// Generates a few months of representative expenses ending today, so the
// dashboard has something meaningful to show on first run.
export function generateSampleExpenses(): ExpenseInput[] {
  const today = new Date();
  const samples: Array<{
    daysAgo: number;
    amount: number;
    category: ExpenseInput["category"];
    description: string;
  }> = [
    { daysAgo: 1, amount: 12.5, category: "Food", description: "Coffee & bagel" },
    { daysAgo: 2, amount: 54.2, category: "Food", description: "Grocery run" },
    { daysAgo: 3, amount: 38.0, category: "Transportation", description: "Gas fill-up" },
    { daysAgo: 4, amount: 15.99, category: "Entertainment", description: "Streaming subscription" },
    { daysAgo: 6, amount: 89.5, category: "Shopping", description: "New running shoes" },
    { daysAgo: 8, amount: 120.0, category: "Bills", description: "Electricity bill" },
    { daysAgo: 10, amount: 22.4, category: "Food", description: "Lunch with coworkers" },
    { daysAgo: 12, amount: 45.0, category: "Transportation", description: "Rideshare to airport" },
    { daysAgo: 15, amount: 9.75, category: "Other", description: "Parking meter" },
    { daysAgo: 18, amount: 65.3, category: "Shopping", description: "Winter jacket" },
    { daysAgo: 20, amount: 200.0, category: "Bills", description: "Internet & phone" },
    { daysAgo: 24, amount: 33.6, category: "Entertainment", description: "Movie night" },
    { daysAgo: 30, amount: 48.9, category: "Food", description: "Weekly groceries" },
    { daysAgo: 36, amount: 27.0, category: "Transportation", description: "Metro pass" },
    { daysAgo: 42, amount: 150.0, category: "Bills", description: "Health insurance" },
    { daysAgo: 48, amount: 60.0, category: "Shopping", description: "Birthday gift" },
    { daysAgo: 55, amount: 18.25, category: "Entertainment", description: "Concert ticket" },
    { daysAgo: 63, amount: 41.1, category: "Food", description: "Dinner out" },
    { daysAgo: 70, amount: 95.0, category: "Bills", description: "Water & gas" },
    { daysAgo: 80, amount: 30.0, category: "Other", description: "Charity donation" },
  ];

  return samples.map(({ daysAgo, amount, category, description }) => {
    const date = new Date(today);
    date.setDate(date.getDate() - daysAgo);
    return {
      date: date.toISOString().slice(0, 10),
      amount,
      category,
      description,
    };
  });
}

export function withIds(inputs: ExpenseInput[]): Expense[] {
  const now = new Date().toISOString();
  return inputs.map((input) => ({
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
  }));
}
