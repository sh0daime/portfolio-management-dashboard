# Cursor Composer Prompt — Portfolio Management Dashboard

## Context

I am building an internship assessment project titled **Portfolio Management Dashboard**.

The assessment requirements are:

- Build a basic portfolio management dashboard application.
- Implement user authentication with login/logout using JWT.
- Create a dashboard where users can view their investment portfolios.
- Display asset summaries such as stocks, bonds, mutual funds, including:
  - current value
  - purchase price
  - performance metrics
- Implement transaction history for buy/sell transactions.
- Allow users to add new investments and edit existing ones.
- Use any frontend, backend, and database technology.
- Use Git for source control and demonstrate commit history.
- Final deliverable must be a `Dockerfile` or `docker-compose.yml` that can run the application.

## Chosen Stack

Use the following stack:

### Frontend and Backend

- **Next.js App Router**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **React Hook Form**
- **Zod**
- **Recharts**
- **TanStack Table if useful**

The frontend and backend should live inside the same Next.js application.

Use **Next.js Route Handlers** under `app/api/...` for backend endpoints.

### Database

- **PostgreSQL**
- **Prisma ORM**

### Authentication

- JWT-based authentication.
- Password hashing using `bcryptjs`.
- JWT signing/verifying using `jose`.
- Store JWT in an **HTTP-only cookie**.
- Protect dashboard routes using middleware.
- Provide:
  - register
  - login
  - logout
  - current user endpoint

### Docker

- Use `docker-compose.yml` with:
  - `app`
  - `postgres`
- The reviewer should be able to run:

```bash
docker compose up --build
```

Then open:

```text
http://localhost:3000
```

The app should include seeded demo data and a demo user.

Demo login:

```text
Email: demo@example.com
Password: password123
```

---

# Goal

Build a clean, professional, full-stack **Portfolio Management Dashboard** that satisfies the assessment requirements and is easy to run locally using Docker Compose.

Focus on stability, clean architecture, and a polished dashboard UI. Do not overcomplicate with live stock APIs or real brokerage integrations.

---

# Expected User Flow

1. User lands on the login page.
2. User can log in with demo credentials.
3. After login, user is redirected to `/dashboard`.
4. Dashboard shows:
   - total portfolio value
   - total invested cost
   - total gain/loss
   - portfolio return percentage
   - asset allocation chart
   - recent transactions
   - top/worst performing investments
5. User can visit `/investments`.
6. User can add a new investment.
7. User can edit an existing investment.
8. User can view transaction history at `/transactions`.
9. User can log out.
10. Unauthenticated users cannot access protected pages.

---

# App Routes

Use this route structure:

```text
/
  Redirect to /dashboard if authenticated, otherwise /login

/login
/register

/dashboard
/investments
/investments/new
/investments/[id]/edit
/transactions
```

Use route groups if helpful:

```text
app/(auth)/login/page.tsx
app/(auth)/register/page.tsx

app/(dashboard)/layout.tsx
app/(dashboard)/dashboard/page.tsx
app/(dashboard)/investments/page.tsx
app/(dashboard)/investments/new/page.tsx
app/(dashboard)/investments/[id]/edit/page.tsx
app/(dashboard)/transactions/page.tsx
```

---

# API Routes

Create these backend API endpoints using Next.js Route Handlers.

## Authentication

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### Register

Request body:

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "password123"
}
```

Behavior:

- Validate input with Zod.
- Reject duplicate emails.
- Hash password using bcrypt.
- Create user.
- Issue JWT.
- Store JWT in HTTP-only cookie.
- Return safe user object without password hash.

### Login

Request body:

```json
{
  "email": "demo@example.com",
  "password": "password123"
}
```

Behavior:

- Validate input.
- Find user by email.
- Compare password with bcrypt.
- Issue JWT.
- Store JWT in HTTP-only cookie.
- Return safe user object.

### Logout

Behavior:

- Clear auth cookie.
- Return success response.

### Me

Behavior:

- Read JWT cookie.
- Verify token.
- Return current authenticated user.
- Return 401 if unauthenticated.

---

## Portfolio Summary

```text
GET /api/portfolio/summary
```

Authenticated only.

Return data like:

```json
{
  "totalValue": 15240,
  "totalCost": 13000,
  "totalGainLoss": 2240,
  "returnPercent": 17.23,
  "allocation": [
    {
      "assetType": "STOCK",
      "value": 9000
    },
    {
      "assetType": "BOND",
      "value": 3000
    },
    {
      "assetType": "MUTUAL_FUND",
      "value": 3240
    }
  ],
  "topPerformers": [],
  "worstPerformers": [],
  "recentTransactions": []
}
```

Calculations:

```text
currentValue = quantity * currentPrice
costBasis = quantity * purchasePrice
gainLoss = currentValue - costBasis
returnPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0
```

---

## Investments

```text
GET    /api/investments
POST   /api/investments
GET    /api/investments/[id]
PUT    /api/investments/[id]
DELETE /api/investments/[id]
```

All endpoints are authenticated.

### Investment fields

```text
symbol
name
assetType
quantity
purchasePrice
currentPrice
purchaseDate
```

### Add investment behavior

When a user adds a new investment:

- Validate input with Zod.
- Create an investment owned by the current user.
- Also create an initial `BUY` transaction automatically.
- Return the created investment.

### Edit investment behavior

When a user edits an investment:

- Validate ownership.
- Update only that user's investment.
- Return updated investment.

### Delete investment behavior

Optional but recommended.

- Validate ownership.
- Delete related transactions if necessary or use cascading delete.
- Return success response.

---

## Transactions

```text
GET  /api/transactions
POST /api/transactions
```

Authenticated only.

### Transaction fields

```text
investmentId
type
quantity
price
transactionDate
notes
```

### Transaction behavior

For the assessment, transaction history can mainly act as a record of buy/sell actions.

When creating a transaction:

- Validate input with Zod.
- Validate that the investment belongs to the current user.
- Create the transaction.
- Optionally update investment quantity:
  - BUY increases quantity.
  - SELL decreases quantity.
  - Reject SELL if quantity would go below zero.

This quantity update is a nice extra feature, but prioritize stability.

---

# Prisma Schema

Create `prisma/schema.prisma`.

Use this model structure:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String        @id @default(cuid())
  name         String
  email        String        @unique
  passwordHash String

  investments  Investment[]
  transactions Transaction[]

  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
}

model Investment {
  id            String        @id @default(cuid())
  userId        String
  user          User          @relation(fields: [userId], references: [id], onDelete: Cascade)

  symbol        String
  name          String
  assetType     AssetType
  quantity      Float
  purchasePrice Float
  currentPrice  Float
  purchaseDate  DateTime

  transactions  Transaction[]

  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  @@index([userId])
  @@index([symbol])
}

model Transaction {
  id              String          @id @default(cuid())
  userId          String
  user            User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  investmentId    String
  investment      Investment      @relation(fields: [investmentId], references: [id], onDelete: Cascade)

  type            TransactionType
  quantity        Float
  price           Float
  transactionDate DateTime
  notes           String?

  createdAt       DateTime        @default(now())

  @@index([userId])
  @@index([investmentId])
}

enum AssetType {
  STOCK
  BOND
  MUTUAL_FUND
  ETF
  CASH
}

enum TransactionType {
  BUY
  SELL
}
```

---

# Seed Data

Create `prisma/seed.ts`.

Seed one user:

```text
Name: Demo User
Email: demo@example.com
Password: password123
```

Seed investments:

```text
AAPL - Apple Inc. - STOCK
TSLA - Tesla Inc. - STOCK
HKGB10Y - Hong Kong Government Bond 10Y - BOND
VGF - Vanguard Growth Fund - MUTUAL_FUND
CASH - Cash Reserve - CASH
```

Use realistic values:

```text
AAPL:
quantity: 20
purchasePrice: 150
currentPrice: 185

TSLA:
quantity: 8
purchasePrice: 210
currentPrice: 175

HKGB10Y:
quantity: 30
purchasePrice: 100
currentPrice: 102

VGF:
quantity: 40
purchasePrice: 50
currentPrice: 57

CASH:
quantity: 1
purchasePrice: 2000
currentPrice: 2000
```

Seed several transactions:

```text
BUY AAPL
BUY TSLA
SELL TSLA
BUY HKGB10Y
BUY VGF
BUY CASH
```

---

# Project Structure

Use a clean structure similar to this:

```text
portfolio-dashboard/
  app/
    api/
      auth/
        login/route.ts
        logout/route.ts
        register/route.ts
        me/route.ts
      portfolio/
        summary/route.ts
      investments/
        route.ts
        [id]/route.ts
      transactions/
        route.ts

    login/page.tsx
    register/page.tsx
    dashboard/page.tsx
    investments/page.tsx
    investments/new/page.tsx
    investments/[id]/edit/page.tsx
    transactions/page.tsx

    layout.tsx
    page.tsx
    globals.css

  components/
    dashboard/
      PortfolioSummaryCards.tsx
      AssetAllocationChart.tsx
      PerformanceOverview.tsx
      RecentTransactions.tsx
    investments/
      InvestmentForm.tsx
      InvestmentsTable.tsx
    transactions/
      TransactionsTable.tsx
    layout/
      AppSidebar.tsx
      Topbar.tsx
    ui/
      shadcn components

  lib/
    auth.ts
    db.ts
    password.ts
    validations.ts
    portfolio.ts
    format.ts

  prisma/
    schema.prisma
    seed.ts

  middleware.ts
  Dockerfile
  docker-compose.yml
  .env.example
  README.md
  package.json
```

This does not have to be exact, but keep the code organized.

---

# UI Requirements

The UI should look like a real financial dashboard.

Use:

- clean sidebar navigation
- cards for summary statistics
- table for investments
- table for transactions
- chart for allocation
- badges for asset types
- green/red styling for gain/loss
- responsive design

Main navigation:

```text
Dashboard
Investments
Transactions
Logout
```

Dashboard cards:

```text
Total Portfolio Value
Total Cost
Total Gain/Loss
Return %
```

Investments table columns:

```text
Symbol
Name
Asset Type
Quantity
Purchase Price
Current Price
Current Value
Gain/Loss
Return %
Actions
```

Transactions table columns:

```text
Date
Type
Symbol
Asset Name
Quantity
Price
Total Amount
Notes
```

Use formatting helpers:

```text
formatCurrency()
formatPercent()
formatDate()
```

---

# Authentication Implementation Details

Create `lib/auth.ts`.

It should include:

```text
createToken(userId)
verifyToken(token)
getCurrentUser()
requireUser()
setAuthCookie()
clearAuthCookie()
```

JWT payload should include:

```json
{
  "sub": "user-id"
}
```

Cookie settings:

```text
httpOnly: true
sameSite: "lax"
secure: process.env.NODE_ENV === "production"
path: "/"
maxAge: 60 * 60 * 24 * 7
```

Use `middleware.ts` to protect:

```text
/dashboard
/investments
/transactions
```

If unauthenticated, redirect to `/login`.

If authenticated and visiting `/login` or `/register`, redirect to `/dashboard`.

---

# Validation

Create `lib/validations.ts`.

Use Zod schemas:

```text
registerSchema
loginSchema
investmentSchema
transactionSchema
```

Validation should check:

- email must be valid
- password must be at least 6 characters
- quantity must be positive
- prices must be non-negative
- asset type must be valid
- transaction type must be BUY or SELL

---

# Portfolio Calculations

Create `lib/portfolio.ts`.

Include reusable functions:

```text
calculateInvestmentMetrics(investment)
calculatePortfolioSummary(investments, transactions)
groupAllocationByAssetType(investments)
```

Investment-level metrics:

```text
currentValue
costBasis
gainLoss
returnPercent
```

Portfolio-level metrics:

```text
totalValue
totalCost
totalGainLoss
returnPercent
allocation
topPerformers
worstPerformers
recentTransactions
```

---

# Docker Requirements

Create a production-ready `Dockerfile`.

Also create `docker-compose.yml`.

The reviewer should only need:

```bash
docker compose up --build
```

Use PostgreSQL container.

Example environment:

```text
DATABASE_URL=postgresql://portfolio:portfolio@db:5432/portfolio_db
JWT_SECRET=replace-with-a-secure-secret
```

Important:

- Make sure Prisma migrations run properly.
- Make sure seed data is available.
- The app must be accessible at `localhost:3000`.

A simple and acceptable approach is to use an entrypoint command in Compose:

```bash
sh -c "npx prisma migrate deploy && npx prisma db seed && npm start"
```

During local development, use:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

---

# README Requirements

Create a clear `README.md`.

Include:

```text
# Portfolio Management Dashboard

## Features

- JWT authentication
- Portfolio overview dashboard
- Investment CRUD
- Transaction history
- Asset allocation chart
- Gain/loss and return calculations
- PostgreSQL database
- Prisma ORM
- Docker Compose setup

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Prisma
- PostgreSQL
- JWT
- Docker Compose

## Run with Docker

docker compose up --build

Open:

http://localhost:3000

## Demo Login

Email: demo@example.com
Password: password123

## Development Setup

npm install
cp .env.example .env
npx prisma migrate dev
npx prisma db seed
npm run dev

## Assessment Notes

This app satisfies the requested authentication, portfolio overview, transaction history, investment add/edit, database, Git, and Docker deliverable requirements.
```

---

# Commit History Plan

Please create sensible Git commits as the project progresses.

Suggested commit order:

```text
chore: initialize Next.js project
chore: configure Prisma and PostgreSQL schema
feat: add JWT authentication flow
feat: implement portfolio summary API
feat: add investment CRUD endpoints
feat: add transaction history endpoint
feat: build dashboard layout and navigation
feat: add portfolio summary cards and charts
feat: add investments table and forms
feat: add transaction history page
chore: seed demo portfolio data
chore: dockerize application
docs: add setup instructions
```

Do not make one huge commit only.

---

# Implementation Phases

Please implement the project in phases.

## Phase 1 — Initialize Project

- Create a Next.js App Router project with TypeScript.
- Configure Tailwind CSS.
- Initialize shadcn/ui.
- Install required dependencies:
  - `@prisma/client`
  - `prisma`
  - `bcryptjs`
  - `jose`
  - `zod`
  - `react-hook-form`
  - `@hookform/resolvers`
  - `recharts`
  - shadcn/ui components

## Phase 2 — Database and Prisma

- Configure PostgreSQL connection.
- Create Prisma schema.
- Create migrations.
- Generate Prisma client.
- Create seed script.

## Phase 3 — Authentication

- Implement register, login, logout, and current user API.
- Implement JWT helpers.
- Implement HTTP-only auth cookie.
- Implement middleware protection.
- Create login and register pages.

## Phase 4 — Portfolio APIs

- Implement investments API.
- Implement transactions API.
- Implement portfolio summary API.
- Ensure all APIs are authenticated and scoped by current user.

## Phase 5 — Dashboard UI

- Create protected dashboard layout.
- Add sidebar and topbar.
- Add summary cards.
- Add asset allocation chart.
- Add recent transactions.
- Add top/worst performers.

## Phase 6 — Investments UI

- Create investments table.
- Create add investment form.
- Create edit investment form.
- Connect forms to API.
- Show success/error states.

## Phase 7 — Transactions UI

- Create transactions table.
- Show buy/sell badges.
- Show total transaction amount.
- Sort by latest date first.

## Phase 8 — Docker and README

- Create Dockerfile.
- Create docker-compose.yml.
- Create `.env.example`.
- Ensure `docker compose up --build` works from a clean checkout.
- Create README with run instructions and demo credentials.

---

# Quality Requirements

Please ensure:

- TypeScript builds successfully.
- No obvious ESLint errors.
- Prisma schema is valid.
- Docker Compose starts the app and database.
- Demo login works.
- Protected routes are actually protected.
- Users only see their own investments and transactions.
- Forms have validation.
- UI is responsive.
- Financial values are formatted clearly.
- Empty states are handled gracefully.
- Errors are handled with user-friendly messages.

---

# Important Implementation Notes

## Do not use live stock APIs

Use stored `currentPrice` values instead.

Reason:

- avoids API keys
- avoids unreliable external dependency
- keeps assessment easy to run
- satisfies the requirement to display current value and performance metrics

## Keep transaction accounting simple

The app does not need to support advanced portfolio accounting such as FIFO, average cost, realized gains, dividends, or fees.

For this assessment:

- current performance can be calculated from investment quantity, purchase price, and current price.
- transaction history can show buy/sell records.
- adding an investment can create an initial buy transaction.

## Prioritize Docker reliability

The most important deliverable is a Dockerfile or Docker Compose setup that runs the application.

Make sure this works:

```bash
docker compose up --build
```

## Polish matters

Make the UI look professional enough for a financial dashboard.

Use:

- good spacing
- clear cards
- readable tables
- charts
- badges
- sensible empty states
- loading states where appropriate

---

# Final Acceptance Criteria

The project is done when:

- `docker compose up --build` starts the full app.
- PostgreSQL starts automatically.
- Prisma migrations apply successfully.
- Seed data is available.
- User can log in with:
  - `demo@example.com`
  - `password123`
- User can view dashboard summary.
- User can view investment table.
- User can add an investment.
- User can edit an investment.
- User can view transaction history.
- User can log out.
- Unauthenticated users are redirected to login.
- README explains setup clearly.
- Git history contains multiple meaningful commits.

---

# Suggested Final Submission Contents

Submit the repository containing:

```text
Dockerfile
docker-compose.yml
README.md
package.json
prisma/schema.prisma
prisma/seed.ts
app/
components/
lib/
middleware.ts
.env.example
```

Do not include:

```text
node_modules/
.env
.next/
```

Make sure `.gitignore` excludes these.

---

# Start Implementing Now

Please implement this project step by step.

Begin by generating the project structure, installing dependencies, setting up Prisma, and creating the base authentication system. Then continue through the phases above until the app is fully functional and Dockerized.

When making decisions, prefer:

- simple but correct implementation
- clean code organization
- reliable Docker setup
- polished dashboard UI
- clear README documentation
