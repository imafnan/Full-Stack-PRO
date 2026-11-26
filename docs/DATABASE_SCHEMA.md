# MongoDB Atlas Database Schema

All Mongoose models live in `src/models/` and connect through the Vercel serverless-cached singleton in `src/lib/mongodb.ts`. Financial amounts use **integer minor units** alongside ISO currency codes (`BDT`, `USD`, `EUR`, `GBP`).

## Model Files
- `src/models/User.ts`: `User`, `Role`, `Session` (TTL), `PasswordResetToken` (TTL), `VerificationToken` (TTL), `Invitation` (TTL)
- `src/models/Cms.ts`: `SiteSettings`, `Service`, `Skill`, `Experience`, `Education`, `Certification`, `PortfolioProject`, `Testimonial`, `Faq`, `BlogPost`, `MediaAsset`
- `src/models/Crm.ts`: `Client`, `Lead`, `LeadActivity`, `ContactMessage`, `NewsletterSubscriber`, `Conversation`, `Message`
- `src/models/Booking.ts`: `MeetingType`, `Availability`, `BlockedDate`, `Meeting`, `BookingSlot` (unique `{ resourceKey, slotBucketUtc }`)
- `src/models/ClientProject.ts`: `ClientProject`, `Task`, `Milestone`
- `src/models/Finance.ts`: `InvoiceCounter`, `Invoice` (immutable snapshots), `Quotation`, `Payment`, `Expense`
- `src/models/System.ts`: `AuditLog`, `Notification`, `EmailLog`, `BackgroundJob`, `AnalyticsEvent`, `SeoSetting`
