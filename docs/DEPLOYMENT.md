# Deployment Guide (Vercel + MongoDB Atlas + Cloudflare R2)

## Single-Project Vercel Deployment
1. Push `anan-portfolio` to GitHub/GitLab/Bitbucket.
2. Import the repository into **Vercel** with default Next.js build settings (`npm run build`).
3. Configure environment variables from `.env.example` in Vercel Project Settings:
   - Required for persistence & auth: `NEXT_PUBLIC_SITE_URL`, `MONGODB_URI`, `MONGODB_DB_NAME`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD`
   - Optional integrations: `R2_*` (Cloudflare R2), `RESEND_API_KEY` + `EMAIL_FROM` + `ADMIN_NOTIFICATION_EMAIL`, `GOOGLE_*` (Calendar/Meet), `CRON_SECRET`
4. Run `npm run db:seed` once against your MongoDB Atlas cluster to create RBAC roles, default services/meeting types, and the initial Super Admin account.
5. `vercel.json` automatically registers the hourly `/api/cron/process-jobs` Cron Job for email retries and scheduled reminders.

## Local Development
```bash
npm install
cp .env.example .env.local
npm run db:seed
npm run dev
```
