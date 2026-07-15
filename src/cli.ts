import { Command } from "commander";
import { JsonExpenseRepository } from "./repository/expenseRepository.js";
import { ExpenseService } from "./services/expenseService.js";

const DATA_FILE = new URL("../data/expenses.json", import.meta.url).pathname;

export function buildCli(dataFile: string = DATA_FILE): Command {
  const service = new ExpenseService(new JsonExpenseRepository(dataFile));
  const program = new Command();

  program
    .name("expense")
    .description("Track expenses from the command line")
    .version("1.0.0");

  program
    .command("add")
    .description("Add a new expense")
    .requiredOption("-a, --amount <number>", "expense amount")
    .requiredOption("-c, --category <name>", "expense category")
    .option("-d, --description <text>", "description", "")
    .option("--date <date>", "date (YYYY-MM-DD)", new Date().toISOString().slice(0, 10))
    .action(async (opts) => {
      const expense = await service.addExpense({
        amount: Number(opts.amount),
        category: opts.category,
        description: opts.description,
        date: opts.date,
      });
      console.log(`Added expense ${expense.id}: ${expense.amount} (${expense.category})`);
    });

  program
    .command("list")
    .description("List all expenses")
    .action(async () => {
      const expenses = await service.listExpenses();
      if (expenses.length === 0) {
        console.log("No expenses recorded yet.");
        return;
      }
      for (const e of expenses) {
        console.log(`${e.id}  ${e.date}  ${e.amount.toFixed(2)}  ${e.category}  ${e.description}`);
      }
    });

  program
    .command("remove <id>")
    .description("Remove an expense by id")
    .action(async (id: string) => {
      const removed = await service.removeExpense(id);
      console.log(removed ? `Removed expense ${id}` : `No expense found with id ${id}`);
    });

  program
    .command("summary")
    .description("Show totals by category")
    .action(async () => {
      const totals = await service.totalsByCategory();
      if (totals.length === 0) {
        console.log("No expenses recorded yet.");
        return;
      }
      for (const { category, total } of totals) {
        console.log(`${category.padEnd(20)} ${total.toFixed(2)}`);
      }
    });

  program
    .command("monthly <month>")
    .description("Show total for a given month (YYYY-MM)")
    .action(async (month: string) => {
      const total = await service.monthlyTotal(month);
      console.log(`Total for ${month}: ${total.toFixed(2)}`);
    });

  return program;
}
