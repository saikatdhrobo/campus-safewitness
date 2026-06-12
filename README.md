# Campus SafeWitness

Anonymous Incident Reporting Portal for University Campuses.

Built with Next.js 16, TypeScript, Tailwind CSS v4, Shadcn/ui, Prisma v7, PostgreSQL.

## Quick Start

```bash
npm install
cp .env.example .env   # then fill in your DATABASE_URL and JWT_SECRET
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo
3. Add environment variables:

| Name | Value |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string from [Neon](https://neon.tech) (free) |
| `JWT_SECRET` | Run `openssl rand -hex 32` to generate |

4. Deploy — Vercel auto-detects Next.js and runs `prisma generate` before build

## Default Admin

After seeding: `admin@safewitness.edu` / `Admin@123456`
