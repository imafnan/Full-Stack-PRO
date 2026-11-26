# AFNAN ALAM ANAN — 3D Portfolio, Client Portal & Business Management Platform

Single full-stack **Next.js (App Router)** application combining an interactive Three.js 3D software engineer portfolio, CMS, CRM & Lead Pipeline, atomic Meeting Booking system, PDFKit Invoice & Quotation generator, Expense & Payment tracking, Admin Dashboard, and secure Client Portal — ready for one-click **Vercel** deployment.

## Architecture & Stack
- **Frontend & Backend**: Next.js (App Router, Node.js Route Handlers), React 19, TypeScript (strict), Tailwind CSS v4, Lucide React, React Hook Form, Zod, TanStack Query, Recharts, Zustand, next-themes.
- **3D & Animation**: Three.js, React Three Fiber, React Three Drei, custom GLSL shaders, GSAP, Motion, Lenis Smooth Scroll.
- **Database**: MongoDB Atlas + Mongoose (serverless-cached connection in `src/lib/mongodb.ts`).
- **Storage**: Cloudflare R2 via AWS S3-compatible presigned URLs (`src/lib/r2.ts`).
- **Email, Calendar & PDF**: Resend (`src/lib/email.ts`), Google Calendar API (`src/lib/google-calendar.ts`), PDFKit (`src/lib/pdf.ts`).
- **Scheduled Tasks**: Vercel Cron (`/api/cron/process-jobs` in `vercel.json`) backed by MongoDB `BackgroundJob` collection.
- **Deployment**: Single Vercel project (`npm`).

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and set your MongoDB Atlas URI, `AUTH_SECRET`, and initial admin credentials (`ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD`). Optional integrations (`R2_*`, `RESEND_API_KEY`, `GOOGLE_*`, `CRON_SECRET`) activate automatically when configured.

### 3. Seed RBAC Roles, Services, Meeting Types & Super Admin
```bash
npm run db:seed
```

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000`.

## Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm run build` | Build production Next.js frontend + API Route Handlers |
| `npm run start` | Start production Next.js server |
| `npm run lint` | Run ESLint across `src`, `scripts`, and `tests` |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | Run Vitest unit test suite (money math, booking slots, Zod, PDFKit) |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run db:seed` | Seed roles, default services, availability, and Super Admin |

## Deploying to Vercel
1. Connect this repository in Vercel (Root Directory: `anan-portfolio`).
2. Add the environment variables from `.env.example` in Vercel Project Settings.
3. Deploy — Vercel automatically serves the frontend, Node.js `/api/*` Route Handlers, and hourly Cron Jobs from a single domain.
