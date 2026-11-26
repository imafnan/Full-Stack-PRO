# System Architecture (Single Next.js Full-Stack Application)

## Unified Vercel-Ready Architecture
Both frontend UI and backend REST APIs live inside one Next.js App Router project:
- `src/app/(portfolio)/*`: Public 3D portfolio, case studies, services, blog, contact, 6-step inquiry wizard, booking UI, resume, and legal pages.
- `src/app/(auth)/*`: Login, password reset, email verification, and client invitation onboarding.
- `src/app/admin/*`: Private business management dashboard (KPIs, CMS, CRM Leads, Clients, Client Projects, Meetings, Quotations, Invoices, Expenses, Settings).
- `src/app/client/*`: Secure client portal scoped strictly by `req.user.clientId`.
- `src/app/shared/*`: Scoped expiring token links for viewing invoices, acting on quotations (`POST`), and managing meetings (`POST`).
- `src/app/api/**`: Node.js Route Handlers (`export const runtime = "nodejs"`) serving relative `/api/*` endpoints from the same origin.

## Serverless Data & Storage Layer
- **MongoDB Atlas + Mongoose**: Cached global connection (`src/lib/mongodb.ts`) avoids exhausting connections on serverless cold/warm invocations.
- **Cloudflare R2**: Direct browser-to-R2 presigned PUT uploads and short-lived presigned GET downloads (`src/lib/r2.ts`).
- **PDFKit**: Pure-Node PDF generation (`src/lib/pdf.ts`) for invoices and quotations without Chromium overhead.
- **Resend + Vercel Cron**: Transactional email delivery (`src/lib/email.ts`) with MongoDB `BackgroundJob` retry queue processed via `/api/cron/process-jobs`.
