import { randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import type { Expense, NewExpense } from "../models/expense.js";

// Abstraction so the storage backend (JSON file today, a real DB later)
// can be swapped without touching service/business logic.
export interface ExpenseRepository {
  add(expense: NewExpense): Promise<Expense>;
  list(): Promise<Expense[]>;
  remove(id: string): Promise<boolean>;
}

export class JsonExpenseRepository implements ExpenseRepository {
  constructor(private readonly filePath: string) {}

  async add(expense: NewExpense): Promise<Expense> {
    const expenses = await this.list();
    const created: Expense = { id: randomUUID(), ...expense };
    expenses.push(created);
    await this.save(expenses);
    return created;
  }

  async list(): Promise<Expense[]> {
    try {
      const raw = await readFile(this.filePath, "utf-8");
      return JSON.parse(raw) as Expense[];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }
      throw err;
    }
  }

  async remove(id: string): Promise<boolean> {
    const expenses = await this.list();
    const filtered = expenses.filter((e) => e.id !== id);
    if (filtered.length === expenses.length) return false;
    await this.save(filtered);
    return true;
  }

  private async save(expenses: Expense[]): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(expenses, null, 2));
  }
}
