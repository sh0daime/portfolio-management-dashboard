# Portfolio Management Dashboard

Full-stack portfolio dashboard with JWT auth, portfolio analytics, investments CRUD, and transaction history. Built with Next.js (App Router), Prisma, and PostgreSQL.

## Features

- JWT authentication (HTTP-only cookie)
- Portfolio overview with **insight cards**, **historical value chart** (daily snapshots), and allocation chart
- Investment CRUD with **sortable / filterable** table (TanStack Table)
- **Record transactions** (buys update weighted average cost; sells reduce quantity)
- Transaction history with search, filters, and sorting
- **Light / dark mode** (persisted preference)
- **Portfolio Analytics** (`/analytics`) — risk/return metrics from daily snapshots (Sharpe, Sortino, drawdown, etc.)
- **User Profile** (`/profile`) — update name, email, and password (authenticated)
- Docker Compose setup (seed runs once per empty demo user — **idempotent**)

## Tech Stack

Prisma is pinned to **5.22** so the datasource `url` can live in `schema.prisma` as in the project spec (Prisma 7 moves URLs into `prisma.config.ts`).

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Prisma
- PostgreSQL
- JWT (jose)
- Docker Compose

## Run with Docker

From the project root:

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000).

The app runs migrations on startup. **`prisma db seed`** ensures `demo@example.com` exists and **fills the demo portfolio if that user has zero investments** (so registering the demo email first no longer leaves an empty portfolio). If the demo user already has holdings, seed does not duplicate them. For the **demo user only**, seed **resets the demo password** to `password123` and **ensures up to 90 days** of deterministic historical portfolio snapshots (backfilling when fewer than 90 exist).

Use **Record transaction** (`/transactions/new`) to post buys/sells against existing holdings.

### Demo login

- **Email:** `demo@example.com`
- **Password:** `password123`

## Investments vs Transactions

This application separates **Investments** from **Transactions** because they represent different layers of portfolio data.

### Investments

An **Investment** represents the user's current holding or position in an asset.

Examples:

- AAPL stock holding
- Hong Kong Government Bond position
- Mutual fund holding
- Cash reserve

The Investments page answers questions such as:

- What assets does the user currently hold?
- How many units/shares does the user hold?
- What is the average purchase price or cost basis?
- What is the current valuation price?
- What is the current value, gain/loss, and return?

In the database, investments are stored in the `Investment` table and represent the current portfolio state.

### Transactions

A **Transaction** represents a historical buy/sell event related to an investment.

Examples:

- BUY 20 AAPL shares at $150
- SELL 2 TSLA shares at $175
- BUY 30 bond units at $100

The Transactions page answers questions such as:

- What buy/sell activity has happened?
- When did each transaction happen?
- What quantity and price were involved?
- What actions led to the current holdings?

In the database, transactions are stored in the `Transaction` table and represent the activity history behind the portfolio.

### How they work together

When a user adds a new investment, the app creates:

1. an `Investment` record representing the current holding, and
2. an initial `BUY` transaction representing the opening purchase.

When a user records a transaction:

- `BUY` transactions increase the investment quantity and update the weighted average purchase price.
- `SELL` transactions reduce the investment quantity.
- The transaction is kept in history for auditability.
- The app updates the daily portfolio snapshot so dashboard and analytics charts remain current.

The app also provides an optional checkbox when recording a transaction:

> Use this transaction price as the latest current price

If checked, the transaction price updates the investment's `currentPrice` for valuation purposes. If unchecked, the current valuation price remains unchanged.

### Design rationale

The original requirements ask to allow users to view buy/sell transaction history and add/edit investments. This implementation keeps those required flows, while also adding transaction recording as an enhancement so the transaction history can evolve beyond seeded demo data.

This design uses a practical hybrid model:

- `Investment` = current portfolio position
- `Transaction` = historical buy/sell event

This keeps dashboard calculations efficient while preserving a clear transaction history.

## Portfolio time-series snapshots

The dashboard stores **daily portfolio snapshots** to power the **portfolio value over time** chart (`GET /api/portfolio/history`).

- **Snapshots drive the dashboard time-series chart** (no separate market data feed).
- - Snapshots are **created or updated** whenever portfolio data changes: investments are **added, edited, or deleted**, or a **transaction** is **recorded**. BUY transactions update quantity and weighted-average cost basis, while SELL transactions reduce quantity. By default, trades do not change `currentPrice`; however, users may optionally check **"Use this transaction price as the latest current price"** when recording a transaction to update the valuation price.
- Values come from stored holdings (`quantity`, `purchasePrice`, `currentPrice`). **No external stock market API** is used.

Snapshot rows are **upserted** per user per UTC calendar day (`dateKey`).

## Portfolio Analytics

The app includes an **Analytics** page (`/analytics`) that calculates portfolio performance metrics from **daily portfolio snapshots**: cumulative return, annualized return and volatility (252-day convention), **Sharpe** and **Sortino** ratios (configurable annual risk-free rate), max drawdown, best/worst day, and positive-day ratio, plus charts for value, daily returns, and drawdown.

These analytics use **stored snapshot series only** and do **not** call any external market data API.

## User profile

Authenticated users can update their **name** and **email** (unique across accounts) and **change their password** (requires current password) from **Profile** (`/profile`). Profile APIs: `GET /api/profile`, `PUT /api/profile`, `PUT /api/profile/password`. Responses never include `passwordHash`.

## Development setup

Prerequisites: Node 20+, PostgreSQL (local or Docker).

```bash
npm install
cp .env.example .env
# Ensure DATABASE_URL points at your Postgres instance, then:
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Set `JWT_SECRET` to a string at least 16 characters long.

## Scope and assumptions

This project is designed as a demo portfolio management dashboard.

Important assumptions:

- The app does not use live stock market APIs.
- `currentPrice` is manually stored and represents the latest valuation price entered by the user.
- `purchasePrice` represents the weighted average cost basis for the current holding.
- BUY transactions update quantity and weighted average purchase price.
- SELL transactions reduce quantity but do not calculate realized gains/losses.
- Portfolio analytics are based on stored daily portfolio snapshots.
- Historical snapshots are seeded for the demo user so charts are visible immediately after running the app.
- Advanced production features such as FIFO accounting, dividends, fees, tax lots, realized gains, benchmark comparison, and live market-data ingestion are outside the scope of this demo version.
