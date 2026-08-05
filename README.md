# Football Organiser

Manages weekly 5-a-side games. Built because I got tired of WhatsApp polls, people forgetting to pay, and arguments about whether the teams were fair.

## Features

- **Availability** — players confirm for the week, replaces the group chat poll
- **Team balancer** — generates balanced teams based on player ratings
- **Subs tracker** — who's paid, who owes, no more spreadsheets
- **Match history** — scores, who played, streaks

## Stack

Next.js (App Router), TypeScript, Prisma, PostgreSQL, Tailwind CSS. Deployed on Vercel.

## Running locally

```bash
npm install
cp .env.example .env.local  # add your database URL
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
src/
  app/           — pages and API routes (Next.js App Router)
  components/    — UI components
  lib/           — shared utilities, database client
prisma/
  schema.prisma  — data model
```

## Status

Active development. Core availability and team balancing working, subs tracker in progress.
