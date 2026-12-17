# SpendWise – MERN Expense Tracker

**Problem:** people lose track of where their money goes. SpendWise lets a user log expenses, filter them, and see spending by category.

## Features / workflows
1. Add, edit and delete expenses (title, amount, category, date, note).
2. Filter by category and date range; paginated list (newest first).
3. Summary card: total and per-category breakdown (MongoDB aggregation), which follows the active filters.

## Stack and structure
```
server/  Express + Mongoose
  src/app.js              app factory (testable without a DB connection)
  src/server.js           entry point: connect DB, then listen
  src/models/             Mongoose schema + indexes
  src/validators/         Zod schemas (single source of truth for categories/rules)
  src/middleware/         validate, validateId, error handler (ApiError)
  src/controllers/        request handlers
  src/routes/             route definitions
  tests/                  Jest + Supertest + mongodb-memory-server
client/  React (Vite)
  src/api.js              fetch wrapper; normalises server errors
  src/App.jsx             state, filters, pagination
  src/components/         ExpenseForm, ExpenseList, Summary
```

## Run locally
Prerequisites: Node 18+, MongoDB running locally (or an Atlas URI).
```bash
cd server && cp .env.example .env && npm install && npm run dev   # http://localhost:5000
cd client && npm install && npm run dev                            # http://localhost:5173 (proxies /api)
cd server && npm test                                              # API tests
```

## API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/expenses?category&from&to&page&limit` | `{ data, meta }`, limit max 100 |
| GET | `/api/expenses/summary?category&from&to` | `{ total, byCategory[] }` |
| GET/PUT/DELETE | `/api/expenses/:id` | 400 invalid id, 404 not found |
| POST | `/api/expenses` | 201 + created doc |

Errors are JSON: `{ "error": "...", "details": ["field: message"] }` (400 validation, 404, 500 with no internals leaked).

## Validation and error handling
- Server: Zod on body and query (unknown fields rejected, amount > 0, enum category, valid date), ObjectId check, Mongoose validators as a second layer, malformed-JSON handling, central error middleware.
- Client: pre-submit checks, server messages shown in the form, load/network errors shown in a banner.

## Testing status
`server/tests/expenses.test.js` has 15 tests: CRUD, validation rejections, filters, pagination, summary maths, invalid/missing ids, 404 route.
**Verified in my build environment:** server loads; validation/400/404/malformed-JSON paths return the expected responses; client production build succeeds.
**Not verified there:** the Jest suite and full CRUD against MongoDB, because the sandbox could not download the in-memory MongoDB binary. Run `npm test` on your machine and fix anything that surfaces before submitting.

## Known limitations
- No authentication; all data is shared. A `userId` field and JWT auth are the next step.
- Single currency (USD formatting); amounts stored as floating-point numbers (integer cents would be safer).
- Summary uses the same filters as the list but ignores pagination, by design.
- No client-side tests; no rate limiting.

## AI tool usage – Code0 (fill in honestly)
The brief requires documenting 3–5 uses of the Code0 VS Code extension. Complete this section only with things you actually did in Code0.

| # | Activity | What I asked Code0 | How it helped | What I verified myself | Outcome |
|---|---|---|---|---|---|
| 1 | e.g. Understanding the codebase | | | | |
| 2 | e.g. Debugging | | | | |
| 3 | e.g. Refactor / tests | | | | |
