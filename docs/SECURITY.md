# Security Architecture

## Authentication & Sessions
- Passwords hashed with `bcryptjs` (cost factor 12).
- Short-lived JWT access token (`15m`) + refresh token (`7d`) signed with `AUTH_SECRET` and stored exclusively in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies.
- Refresh tokens are SHA-256 hashed in MongoDB `sessions` for revocation and auditability.
- Public admin registration is disabled; Super Admin is seeded exclusively via `npm run db:seed`.

## Authorization & Ownership
- Fine-grained RBAC (`super_admin`, `admin`, `content_editor`, `project_manager`, `client`) enforced on every Next.js API Route Handler via `requirePermission()` and `requireClientUser()`.
- Every `/api/client/*` query scopes explicitly by `user.clientId`, stripping `internalNotes` from client responses.
- Shared financial/booking actions (`accept`, `reject`, `cancel`) strictly require HTTP `POST`.

## Storage & Validation
- Strict Zod validation via `parseAndValidate()` on API inputs.
- Cloudflare R2 presigned uploads validate allowed MIME types and byte size limits; private client documents use short-lived authenticated presigned download URLs.
- All secrets remain strictly server-side (never prefixed with `NEXT_PUBLIC_`).
