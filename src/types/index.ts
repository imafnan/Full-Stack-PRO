export type RoleSlug =
  | "super_admin"
  | "admin"
  | "content_editor"
  | "project_manager"
  | "client";

export type Permission =
  | "cms:read"
  | "cms:write"
  | "projects:read"
  | "projects:write"
  | "crm:read"
  | "crm:write"
  | "bookings:read"
  | "bookings:write"
  | "finance:read"
  | "finance:write"
  | "media:read"
  | "media:write"
  | "analytics:read"
  | "users:read"
  | "users:write"
  | "settings:read"
  | "settings:write"
  | "client:portal";

export const ROLE_PERMISSIONS: Record<RoleSlug, Permission[]> = {
  super_admin: [
    "cms:read",
    "cms:write",
    "projects:read",
    "projects:write",
    "crm:read",
    "crm:write",
    "bookings:read",
    "bookings:write",
    "finance:read",
    "finance:write",
    "media:read",
    "media:write",
    "analytics:read",
    "users:read",
    "users:write",
    "settings:read",
    "settings:write",
  ],
  admin: [
    "cms:read",
    "cms:write",
    "projects:read",
    "projects:write",
    "crm:read",
    "crm:write",
    "bookings:read",
    "bookings:write",
    "finance:read",
    "finance:write",
    "media:read",
    "media:write",
    "analytics:read",
    "users:read",
    "settings:read",
    "settings:write",
  ],
  content_editor: ["cms:read", "cms:write", "media:read", "media:write", "analytics:read"],
  project_manager: [
    "projects:read",
    "projects:write",
    "crm:read",
    "crm:write",
    "bookings:read",
    "bookings:write",
    "media:read",
    "media:write",
  ],
  client: ["client:portal"],
};

export type CurrencyCode = "BDT" | "USD" | "EUR" | "GBP" | string;

export type PublishStatus = "draft" | "published" | "archived" | "private";

export type LeadStatus =
  | "new_inquiry"
  | "contacted"
  | "meeting_scheduled"
  | "proposal_sent"
  | "negotiation"
  | "accepted"
  | "rejected"
  | "converted";

export type ClientProjectStatus =
  | "planning"
  | "designing"
  | "development"
  | "testing"
  | "review"
  | "completed"
  | "on_hold"
  | "cancelled";

export type InvoiceStatus =
  | "draft"
  | "sent"
  | "partially_paid"
  | "paid"
  | "overdue"
  | "cancelled";

export type QuotationStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "rejected"
  | "expired"
  | "converted";

export type MeetingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "rescheduled";

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  errors?: Array<{ field?: string; message: string }>;
  requestId?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: RoleSlug;
  permissions: Permission[];
  clientId?: string | null;
  status: "active" | "suspended" | "pending";
  emailVerifiedAt?: string | null;
}

export interface SeoMetadata {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export interface PortfolioProjectDTO {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  caseStudy?: string;
  thumbnailUrl?: string;
  coverImageUrl?: string;
  galleryUrls: string[];
  demoVideoUrl?: string;
  technologies: string[];
  objectives: string[];
  problemStatement?: string;
  proposedSolution?: string;
  developmentProcess?: string;
  keyFeatures: string[];
  technicalChallenges?: string;
  outcomes: string[];
  liveUrl?: string;
  githubUrl?: string;
  completionDate?: string;
  status: PublishStatus;
  featured: boolean;
  displayOrder: number;
  seo?: SeoMetadata;
  publishedAt?: string;
}

export interface ServiceDTO {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  overview: string;
  features: string[];
  technologies: string[];
  benefits: string[];
  deliverables: string[];
  processSteps: Array<{ title: string; description: string }>;
  estimatedTimeline?: string;
  startingPriceMinor?: number;
  currency?: CurrencyCode;
  faqs: Array<{ question: string; answer: string }>;
  status: PublishStatus;
  displayOrder: number;
  seo?: SeoMetadata;
}

export interface SkillDTO {
  id: string;
  name: string;
  category: string;
  description?: string;
  icon?: string;
  proficiency: number;
  featured: boolean;
  displayOrder: number;
}

export interface ExperienceDTO {
  id: string;
  organization: string;
  designation: string;
  employmentType: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  displayOrder: number;
}

export interface BlogPostDTO {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  coverImageUrl?: string;
  category?: string;
  tags: string[];
  readingTimeMinutes: number;
  authorName: string;
  featured: boolean;
  status: "draft" | "scheduled" | "published" | "archived";
  publishedAt?: string;
  scheduledFor?: string;
  seo?: SeoMetadata;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
}

export interface HomepageSectionConfig {
  key: string;
  label: string;
  enabled: boolean;
  order: number;
}

export interface SiteSettingsDTO {
  brandName: string;
  tagline: string;
  availabilityStatus: "available" | "limited" | "booked";
  availabilityText: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutIntro: string;
  aboutBio: string;
  philosophy: string;
  contactEmail: string;
  contactPhone?: string;
  location: string;
  businessTimezone: string;
  defaultCurrency: CurrencyCode;
  socialLinks: {
    github?: string;
    linkedin?: string;
    x?: string;
    website?: string;
  };
  resumeUrl?: string;
  footerHeadline: string;
  homepageSections: HomepageSectionConfig[];
}
