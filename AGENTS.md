# AGENTS.md — AFNAN ALAM ANAN Development Rules

## Simplified Single-App Architecture
- **Framework**: Single full-stack Next.js App Router application (`npm`), deployable as one Vercel project.
- **Backend**: Next.js Route Handlers under `src/app/api/**/route.ts` with `export const runtime = "nodejs"`. No separate Express server, no Docker, no Redis/BullMQ, no monorepo tooling.
- **Database**: MongoDB Atlas + Mongoose with serverless connection caching (`src/lib/mongodb.ts`) and schemas under `src/models/`.
- **Storage**: Cloudflare R2 presigned uploads/downloads (`src/lib/r2.ts`). Never proxy large files through Vercel functions.
- **PDFs**: Pure-Node PDFKit (`src/lib/pdf.ts`) — zero Puppeteer/Chromium dependency.
- **Email & Scheduling**: Resend (`src/lib/email.ts`) + MongoDB `BackgroundJob` outbox processed by Vercel Cron (`/api/cron/process-jobs`).

## Design & Security Rules
- Monochrome editorial palette (`#080808`, `#FFFFFF`, `#151515`, `#F4F4F5`) with `#801CFF` brand purple accents and `#06152E` deep navy 3D depth.
- Keep all critical content & navigation in accessible HTML outside WebGL canvases; provide WebGL & `prefers-reduced-motion` fallbacks.
- Enforce authentication, RBAC (`requirePermission`), and strict client ownership (`requireClientUser`) on every protected Route Handler.
- Store auth tokens exclusively in `HttpOnly`, `SameSite=Lax` cookies; use integer minor units for all financial calculations.
