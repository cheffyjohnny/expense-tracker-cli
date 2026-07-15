# expense-tracker-cli

A command-line expense tracker written in TypeScript. Data is stored locally as
JSON, but the storage layer sits behind a repository interface
(`ExpenseRepository`) so it could be swapped for a real database (Postgres,
SQLite, etc.) without touching the CLI or business logic.

## Architecture

```
src/
  models/       Plain data types (Expense)
  repository/   ExpenseRepository interface + JsonExpenseRepository implementation
  services/     ExpenseService — business logic (totals, validation), depends only on the repository interface
  cli.ts        Commander-based CLI wiring
  index.ts      Entry point
```

Because `ExpenseService` depends on the `ExpenseRepository` interface rather
than the JSON implementation directly, tests exercise the service against an
in-memory fake repository instead of hitting the filesystem.

## Usage

```bash
npm install

npm start -- add --amount 12.50 --category food --description "lunch"
npm start -- list
npm start -- summary
npm start -- monthly 2026-07
npm start -- remove <id>
```

Build a standalone binary:

```bash
npm run build
node dist/index.js list
```

## Testing

```bash
npm test
```

Tests cover the service layer: adding/removing expenses, validation, monthly
totals, and category totals.
