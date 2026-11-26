import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, "Invalid reset token"),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[a-z]/, "Must include a lowercase letter")
    .regex(/[0-9]/, "Must include a number"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: resetPasswordSchema.shape.password,
});

export const acceptInvitationSchema = z.object({
  token: z.string().min(16),
  name: z.string().trim().min(2).max(120),
  password: resetPasswordSchema.shape.password,
});

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required").max(180),
  requiredService: z.string().trim().max(120).optional().or(z.literal("")),
  estimatedBudget: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().min(15, "Please share at least 15 characters").max(5000),
  attachmentUrl: z.string().url().optional().or(z.literal("")),
  privacyConsent: z.boolean().refine((v) => v === true, "Privacy consent is required"),
  turnstileToken: z.string().optional(),
});

export const projectInquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  projectType: z.string().trim().min(2).max(120),
  requiredServices: z.array(z.string().trim().min(1)).min(1, "Select at least one service"),
  requirements: z.string().trim().min(20, "Describe your project requirements").max(8000),
  features: z.array(z.string().trim()).optional().default([]),
  objectives: z.string().trim().max(2000).optional().or(z.literal("")),
  budget: z.number().nonnegative().optional(),
  budgetRange: z.string().trim().max(80).optional(),
  currency: z.enum(["BDT", "USD", "EUR", "GBP"]).default("USD"),
  deadline: z.string().optional().or(z.literal("")),
  referenceUrls: z.array(z.string().url()).optional().default([]),
  attachmentKeys: z.array(z.string()).optional().default([]),
  turnstileToken: z.string().optional(),
});

export const bookMeetingSchema = z.object({
  meetingTypeId: z.string().min(1, "Select a meeting type"),
  startAtUtc: z.string().datetime({ message: "Valid ISO UTC start time required" }),
  timezone: z.string().min(2).max(80).default("Asia/Dhaka"),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  projectNotes: z.string().trim().max(3000).optional().or(z.literal("")),
  turnstileToken: z.string().optional(),
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  consent: z.boolean().refine((v) => v === true, "Subscription consent is required"),
});

export const invoiceItemInputSchema = z.object({
  description: z.string().trim().min(1).max(500),
  quantity: z.number().positive(),
  unitPriceMinor: z.number().int().nonnegative(),
});

export const createInvoiceSchema = z.object({
  clientId: z.string().min(1),
  projectId: z.string().optional(),
  currency: z.string().min(3).max(5).default("BDT"),
  issueDate: z.string().datetime().or(z.string().min(8)),
  dueDate: z.string().datetime().or(z.string().min(8)),
  items: z.array(invoiceItemInputSchema).min(1, "At least one line item required"),
  discountMinor: z.number().int().nonnegative().default(0),
  taxRateBps: z.number().int().min(0).max(10000).default(0), // basis points (e.g., 1500 = 15%)
  paymentInstructions: z.string().max(2000).optional(),
  notes: z.string().max(2000).optional(),
  terms: z.string().max(3000).optional(),
});

export const recordPaymentSchema = z.object({
  amountMinor: z.number().int().positive("Payment amount must be positive"),
  method: z.enum(["bank_transfer", "cash", "bkash", "nagad", "card_manual", "other"]),
  transactionReference: z.string().trim().max(160).optional(),
  paidAt: z.string().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const createExpenseSchema = z.object({
  title: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(80),
  amountMinor: z.number().int().positive(),
  currency: z.string().min(3).max(5).default("BDT"),
  date: z.string().min(8),
  paymentMethod: z.string().trim().min(2).max(60),
  receiptKey: z.string().optional(),
  description: z.string().max(2000).optional(),
});

export const createQuotationSchema = z.object({
  clientId: z.string().min(1),
  projectTitle: z.string().trim().min(3).max(200),
  projectScope: z.string().trim().min(10).max(8000),
  deliverables: z.array(z.string().trim().min(1)).min(1),
  timeline: z.string().trim().min(2).max(200),
  currency: z.string().min(3).max(5).default("USD"),
  items: z.array(invoiceItemInputSchema).min(1),
  discountMinor: z.number().int().nonnegative().default(0),
  taxRateBps: z.number().int().min(0).max(10000).default(0),
  paymentMilestones: z
    .array(
      z.object({
        title: z.string().min(1),
        percentage: z.number().min(0).max(100),
        dueTrigger: z.string().min(1),
      })
    )
    .default([]),
  validUntil: z.string().min(8),
  terms: z.string().max(4000).optional(),
  notes: z.string().max(2000).optional(),
});

export const portfolioProjectSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).optional(),
  category: z.string().trim().min(2).max(80),
  shortDescription: z.string().trim().min(10).max(500),
  caseStudy: z.string().max(40000).optional(),
  thumbnailUrl: z.string().optional(),
  coverImageUrl: z.string().optional(),
  galleryUrls: z.array(z.string()).default([]),
  demoVideoUrl: z.string().optional(),
  technologies: z.array(z.string().trim().min(1)).default([]),
  objectives: z.array(z.string()).default([]),
  problemStatement: z.string().max(4000).optional(),
  proposedSolution: z.string().max(4000).optional(),
  developmentProcess: z.string().max(6000).optional(),
  keyFeatures: z.array(z.string()).default([]),
  technicalChallenges: z.string().max(4000).optional(),
  outcomes: z.array(z.string()).default([]),
  liveUrl: z.string().url().optional().or(z.literal("")),
  githubUrl: z.string().url().optional().or(z.literal("")),
  completionDate: z.string().optional(),
  status: z.enum(["draft", "published", "archived", "private"]).default("draft"),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().default(0),
  seo: z
    .object({
      metaTitle: z.string().max(120).optional(),
      metaDescription: z.string().max(320).optional(),
      canonicalUrl: z.string().optional(),
      ogImage: z.string().optional(),
      noIndex: z.boolean().optional(),
    })
    .optional(),
});

export const presignMediaSchema = z.object({
  fileName: z.string().trim().min(1).max(240),
  mimeType: z.string().trim().min(3).max(120),
  size: z.number().int().positive().max(50 * 1024 * 1024),
  visibility: z.enum(["public", "private"]).default("public"),
  folder: z
    .enum([
      "brand",
      "profile",
      "projects",
      "services",
      "blog",
      "testimonials",
      "resumes",
      "models",
      "clients",
      "invoices",
      "quotations",
      "contact-attachments",
      "expense-receipts",
    ])
    .default("projects"),
  entityId: z.string().optional(),
});
