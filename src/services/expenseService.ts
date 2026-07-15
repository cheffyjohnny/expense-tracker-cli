import type { Expense, NewExpense } from "../models/expense.js";
import type { ExpenseRepository } from "../repository/expenseRepository.js";

export interface CategoryTotal {
  category: string;
  total: number;
}

export class ExpenseService {
  constructor(private readonly repo: ExpenseRepository) {}

  async addExpense(expense: NewExpense): Promise<Expense> {
    if (expense.amount <= 0) {
      throw new Error("Amount must be greater than zero");
    }
    return this.repo.add(expense);
  }

  listExpenses(): Promise<Expense[]> {
    return this.repo.list();
  }

  removeExpense(id: string): Promise<boolean> {
    return this.repo.remove(id);
  }

  async monthlyTotal(month: string): Promise<number> {
    const expenses = await this.repo.list();
    return expenses
      .filter((e) => e.date.startsWith(month))
      .reduce((sum, e) => sum + e.amount, 0);
  }

  async totalsByCategory(): Promise<CategoryTotal[]> {
    const expenses = await this.repo.list();
    const totals = new Map<string, number>();
    for (const e of expenses) {
      totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
    }
    return [...totals.entries()]
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);
  }
}
