# REST API Architecture (`/api/*`)

All endpoints run inside Next.js Route Handlers (`export const runtime = "nodejs"`) on the same origin as the frontend.

## Response Envelopes
Success: `{ "success": true, "message": "...", "data": {} }`
Error: `{ "success": false, "message": "...", "code": "ERROR_CODE", "errors": [], "requestId": "req_..." }`

## Core Routes
- `GET /api/health` — Runtime, MongoDB, R2, and Google Calendar status
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/recovery?action=forgot|reset|accept-invitation|verify-email`
- `GET/PATCH /api/settings` — Public site settings & admin updates with `revalidatePath`
- `GET/POST /api/projects`, `GET/PATCH/POST/DELETE /api/projects/[id]` — Portfolio case studies
- `GET/POST /api/services`, `/api/skills`, `/api/experience`, `/api/blog`, `/api/testimonials`
- `GET/POST /api/contact`, `POST /api/inquiries`, `POST /api/newsletter`
- `GET/PATCH /api/availability`, `GET/POST /api/meetings`, `PATCH /api/meetings/[id]` — Atomic slot booking
- `GET/POST /api/clients`, `POST /api/clients/[id]/invite`
- `GET /api/leads`, `PATCH/POST /api/leads/[id]` — Pipeline & transactional Lead → Client + Project conversion
- `GET/POST /api/client-projects`, `PATCH/POST /api/client-projects/[id]`
- `GET/POST /api/invoices`, `POST /api/invoices/[id]/send`, `GET /api/invoices/[id]/pdf` (PDFKit), `POST /api/invoices/[id]/payments`
- `GET/POST /api/quotations`, `GET/POST /api/quotations/[id]` (PDFKit, send, convert)
- `GET /api/payments`, `GET/POST /api/expenses`, `GET/POST /api/analytics`, `GET/POST /api/media` (R2 presign/complete)
- `GET /api/client/dashboard`, `GET/POST /api/client/messages`, `POST /api/client/milestones/[id]/approve`, `POST /api/client/quotations/[id]/respond`
- `GET/POST /api/shared/[kind]/[token]` — Scoped invoice/quotation/meeting token actions
- `GET /api/cron/process-jobs` — Vercel Cron idempotent job runner (`CRON_SECRET`)
