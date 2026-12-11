# Nexus AI — Full-Stack SaaS Analytics & Revenue Intelligence Platform

A full-stack SaaS analytics and revenue intelligence application built with **Next.js (App Router), React, TypeScript, Tailwind CSS, Node.js (Express), and PostgreSQL**, featuring **JWT + HTTP-only Cookie Authentication**, multi-workspace data isolation, and interactive SaaS metrics dashboards.

## Key Highlights

- **Authentication & Session Security**: JWT-based authentication stored in HTTP-only cookies (`nexus_token`) with Bearer token support, registration (`/api/auth/register`), login (`/api/auth/login`), logout (`/api/auth/logout`), and session profile (`/api/auth/me`).
- **Workspace & Starter Data Provisioning**: Automatically provisions a dedicated workspace and baseline SaaS metrics/subscriptions/clients/activity records for newly registered users.
- **SaaS Analytics & Operations Modules**:
  - **Dashboard & Metrics**: Monthly/quarterly revenue, ARR, active users, conversion rate, churn rate, and traffic mix (`/api/dashboard`).
  - **Subscriptions & Billing**: Plan tiers (`Starter`, `Growth`, `Scale`, `Enterprise`), MRR, active customers, and growth tracking (`/api/billing`).
  - **Clients & Activity Feed**: Top customer accounts, billing/product events, and status tracking.
  - **Projects, Team & Reports**: Roadmap/project tracking (`/api/projects`), team directory (`/api/team`), executive/AI forecast reports (`/api/reports`), and workspace/user settings (`/api/settings`).

## Tech Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript, `tsx`, Zod validation, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `cors`
- **Database**: PostgreSQL (`pg`), SQL schema migrations (`src/db/schema.sql`, `src/db/migrate.ts`), and idempotent seeding (`src/db/seed.ts`)

## Project Structure

```text
nexus-ai/
├── backend/
│   ├── src/
│   │   ├── config/db.ts
│   │   ├── db/
│   │   │   ├── migrate.ts
│   │   │   ├── schema.sql
│   │   │   └── seed.ts
│   │   ├── middleware/auth.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── billing.ts
│   │   │   ├── dashboard.ts
│   │   │   ├── projects.ts
│   │   │   ├── reports.ts
│   │   │   ├── settings.ts
│   │   │   └── team.ts
│   │   ├── types/express.d.ts
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── .env.local
│   └── package.json
├── docker-compose.yml
└── README.md
```

Environment Variables
Configure environment variables in Vercel Project Settings (for production) and locally in frontend/.env.local / backend/.env:

DATABASE_URL — PostgreSQL / Supabase connection string

JWT_SECRET — Secret signing key for JWT session tokens

NEXT_PUBLIC_API_URL — Optional API base URL (defaults to /api when deployed as unified Next.js routes on Vercel)

# Database
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>

# Backend
PORT=4000
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:3000
NODE_ENV=development

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:4000/api

Local Setup & Run Guide
1. Backend Setup, Migration & Seed

cd backend
npm install
npx tsx src/db/migrate.ts
npx tsx src/db/seed.ts
npm run dev

Backend API runs at http://localhost:4000 (health check: GET /api/health).

2. Frontend Setup (New Terminal)

cd frontend
npm install
npm run dev

Frontend app runs at http://localhost:3000.

Demo Credentials
Email: alex@nexusai.io

Password: Demo1234!

Notes on Deployment (Vercel + Backend/DB Hosting)
Frontend (frontend/) can be deployed directly to Vercel with NEXT_PUBLIC_API_URL pointing to your deployed backend /api URL.

Because the backend is a stateful/long-running Express + PostgreSQL service with HTTP-only cookies, deploy backend/ on a Node/container host (such as Render, Railway, Fly.io, or a VPS) and keep PostgreSQL hosted on Supabase/Neon/managed Postgres, ensuring FRONTEND_URL and CORS/cookie settings match your production domains.

