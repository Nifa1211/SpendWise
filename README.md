# SpendWise – MERN Expense Tracker

A full-stack expense tracker built with MongoDB, Express, React and Node.js. People lose track of where their money goes; SpendWise lets you log expenses, filter them, and see spending broken down by category.

## Features and functionality
- Add, edit and delete expenses (title, amount, category, date, note)
- Filter by category and date range; paginated list, newest first
- Summary card with total and per-category breakdown (MongoDB aggregation), following the active filters
- Server-side validation (Zod + Mongoose) and client-side pre-checks, with clear error messages
- Consistent JSON error responses (400 validation / invalid id, 404, 500 without leaking internals)

## Technologies used
- **MongoDB** with **Mongoose** (schema, indexes, aggregation)
- **Express.js** on **Node.js** (REST API), **Zod** (validation), **cors**, **dotenv**
- **React 18** with **Vite** (frontend)
- **Jest**, **Supertest**, **mongodb-memory-server** (API tests)

## Application architecture
```
server/
  src/app.js              app factory (testable without a DB connection)
  src/server.js           entry point: connect DB, then listen
  src/models/             Mongoose schema + indexes
  src/validators/         Zod schemas (single source of truth for categories/rules)
  src/middleware/         validate, validateId, central error handler (ApiError)
  src/controllers/        request handlers
  src/routes/             route definitions
  tests/                  Jest + Supertest suite
client/
  src/api.js              fetch wrapper; normalises server errors
  src/App.jsx             state, filters, pagination
  src/components/         ExpenseForm, ExpenseList, Summary
```
Request flow: React → `/api` (Vite proxy in dev) → route → validation middleware → controller → Mongoose → MongoDB.

### API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/expenses?category&from&to&page&limit` | returns `{ data, meta }`, limit max 100 |
| GET | `/api/expenses/summary?category&from&to` | returns `{ total, byCategory[] }` |
| POST | `/api/expenses` | 201 + created document |
| GET / PUT / DELETE | `/api/expenses/:id` | 400 invalid id, 404 not found |

Errors look like `{ "error": "Validation failed", "details": ["amount: Amount must be positive"] }`.

## Setup and installation
Prerequisites: Node.js 18+ and MongoDB (local, Docker, or a free MongoDB Atlas cluster).

```bash
git clone <your-repo-url>
cd spendwise

cd server

cd ../client
npm install
```

## Running the application
```bash
# terminal 1 – API on http://localhost:5000
cd server && npm run dev

# terminal 2 – UI on http://localhost:5173
cd client && npm run dev
```
Check the API at http://localhost:5000/api/health, then open http://localhost:5173.

Run the API tests (first run downloads a MongoDB binary, so it needs internet):
```bash
cd server && npm test
```

## Screenshots / demo
<!-- Replace with your own screenshots (save them in docs/screenshots/) and demo link -->
![Dashboard](docs/screenshots/dashboard.png)
![Add / edit expense](docs/screenshots/form.png)



## Testing and known limitations
The test suite (`server/tests/expenses.test.js`) covers CRUD, validation rejections, filters, pagination, summary maths, invalid/missing ids and unknown routes.

Known limitations:
- No authentication; all data is shared. Adding a `userId` field and JWT auth is the next step.
- Single currency (USD formatting); amounts are stored as floats (integer cents would be safer).
- No client-side tests and no rate limiting.

## AI development experience – Code0
<!-- TO COMPLETE: write this in your own words, based only on what you actually did in Code0. -->
_Describe overall how you used the Code0 VS Code extension: what it was good at, where it was wrong or needed correction, and how you checked its output (running the app, running the tests, reading the diff)._

### Specific tasks where I used Code0
| # | Task | What I asked Code0 | How it helped | What I verified independently | Outcome |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
