export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string; // ISO date string, e.g. "2026-07-15"
}

export type NewExpense = Omit<Expense, "id">;
