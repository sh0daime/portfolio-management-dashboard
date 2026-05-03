# syntax=docker/dockerfile:1

FROM node:20-bookworm-slim AS base

RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json* ./

# postinstall runs `prisma generate`, but schema is not copied until the next step.
RUN npm ci --ignore-scripts

COPY . .

# prisma generate + next build need env at build time; docker-compose overrides at runtime.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/portfolio_build"
ENV JWT_SECRET="build-time-placeholder-secret-32chars!"

RUN npm run build

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && npm run start"]
