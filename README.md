# Portfolio Management Dashboard

Full-stack portfolio dashboard with JWT auth, portfolio analytics, investments CRUD, and transaction history. Built with Next.js (App Router), Prisma, and PostgreSQL.

## Features

- JWT authentication (HTTP-only cookie)
- Portfolio overview dashboard
- Investment CRUD
- Transaction history
- Asset allocation chart
- Gain/loss and return calculations
- PostgreSQL database
- Prisma ORM
- Docker Compose setup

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

The app runs migrations and seeds demo data on startup.

### Demo login

- **Email:** `demo@example.com`
- **Password:** `password123`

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

## Assessment notes

This app meets the internship assessment requirements: authentication, portfolio overview, transaction history, add/edit investments, database layer, Git history, and a Docker Compose deliverable.
