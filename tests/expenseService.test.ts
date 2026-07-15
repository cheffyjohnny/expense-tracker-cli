import { describe, it, expect, beforeEach } from "vitest";
import type { Expense, NewExpense } from "../src/models/expense.js";
import type { ExpenseRepository } from "../src/repository/expenseRepository.js";
import { ExpenseService } from "../src/services/expenseService.js";

class InMemoryExpenseRepository implements ExpenseRepository {
  private expenses: Expense[] = [];
  private nextId = 1;

  async add(expense: NewExpense): Promise<Expense> {
    const created: Expense = { id: String(this.nextId++), ...expense };
    this.expenses.push(created);
    return created;
  }

  async list(): Promise<Expense[]> {
    return [...this.expenses];
  }

  async remove(id: string): Promise<boolean> {
    const before = this.expenses.length;
    this.expenses = this.expenses.filter((e) => e.id !== id);
    return this.expenses.length < before;
  }
}

describe("ExpenseService", () => {
  let repo: InMemoryExpenseRepository;
  let service: ExpenseService;

  beforeEach(() => {
    repo = new InMemoryExpenseRepository();
    service = new ExpenseService(repo);
  });

  it("adds an expense and lists it back", async () => {
    await service.addExpense({ amount: 10, category: "food", description: "lunch", date: "2026-07-15" });
    const expenses = await service.listExpenses();
    expect(expenses).toHaveLength(1);
    expect(expenses[0]).toMatchObject({ amount: 10, category: "food" });
  });

  it("rejects non-positive amounts", async () => {
    await expect(
      service.addExpense({ amount: 0, category: "food", description: "", date: "2026-07-15" })
    ).rejects.toThrow("Amount must be greater than zero");
  });

  it("removes an expense by id", async () => {
    const created = await service.addExpense({ amount: 5, category: "misc", description: "", date: "2026-07-15" });
    const removed = await service.removeExpense(created.id);
    expect(removed).toBe(true);
    expect(await service.listExpenses()).toHaveLength(0);
  });

  it("returns false when removing a non-existent id", async () => {
    expect(await service.removeExpense("does-not-exist")).toBe(false);
  });

  it("computes monthly totals", async () => {
    await service.addExpense({ amount: 10, category: "food", description: "", date: "2026-07-01" });
    await service.addExpense({ amount: 20, category: "food", description: "", date: "2026-07-15" });
    await service.addExpense({ amount: 100, category: "food", description: "", date: "2026-08-01" });

    expect(await service.monthlyTotal("2026-07")).toBe(30);
    expect(await service.monthlyTotal("2026-08")).toBe(100);
    expect(await service.monthlyTotal("2026-09")).toBe(0);
  });

  it("computes totals by category, sorted descending", async () => {
    await service.addExpense({ amount: 10, category: "food", description: "", date: "2026-07-01" });
    await service.addExpense({ amount: 50, category: "rent", description: "", date: "2026-07-01" });
    await service.addExpense({ amount: 5, category: "food", description: "", date: "2026-07-02" });

    const totals = await service.totalsByCategory();
    expect(totals).toEqual([
      { category: "rent", total: 50 },
      { category: "food", total: 15 },
    ]);
  });
});
