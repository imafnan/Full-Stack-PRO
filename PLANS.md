# PLANS.md — Simplified Single-App Architecture Roadmap

All features from Phases 1–7 are unified inside a single **Next.js App Router + MongoDB Atlas + Cloudflare R2 + PDFKit** application deployable as one **Vercel** project using `npm`:
- Public 3D Portfolio (Three.js, R3F, Drei, GLSL shaders, GSAP, Motion, Lenis, Custom Cursor, Draggable 3D Cards)
- Native Next.js Node.js API Route Handlers (`/api/*`) — no separate Express server, no Docker, no Turborepo, no Redis/BullMQ
- Admin Dashboard (`/admin`), CRM & Lead Conversion, Atomic Meeting Booking, PDFKit Invoice & Quotation Generator, Expense Ledger, R2 Media Presigning
- Secure Client Portal (`/client`) strictly isolated by authenticated client ownership
- Vercel Cron (`/api/cron/process-jobs`) backed by MongoDB `BackgroundJob` outbox
