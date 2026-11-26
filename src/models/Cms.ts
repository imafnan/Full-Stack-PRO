import { Schema } from "mongoose";
import { getModel } from "@/lib/mongodb";

const seoSubSchema = new Schema(
  {
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    noIndex: { type: Boolean, default: false },
  },
  { _id: false }
);

const siteSettingsSchema = new Schema(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    brandName: { type: String, default: "AFNAN ALAM ANAN" },
    tagline: {
      type: String,
      default: "Software Engineer, Full-Stack Developer & Digital Solutions Architect",
    },
    availabilityStatus: { type: String, enum: ["available", "limited", "booked"], default: "available" },
    availabilityText: { type: String, default: "Available for selective projects & engineering roles" },
    heroHeadline: { type: String, default: "Engineering Digital Experiences That Matter." },
    heroSubheadline: {
      type: String,
      default:
        "I build scalable web applications, intelligent software solutions, and immersive digital experiences that transform ideas into reality.",
    },
    aboutIntro: {
      type: String,
      default:
        "Software Engineer & Full-Stack Solutions Provider crafting high-performance web applications, business platforms, and interactive 3D digital products.",
    },
    aboutBio: {
      type: String,
      default:
        "[Editable Placeholder — Update your personal biography, career objectives, and engineering story in Admin > Site & Content CMS.]",
    },
    philosophy: {
      type: String,
      default: "Clean architecture, measurable performance, security by default, and deliberate visual craft.",
    },
    profileImageUrl: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },
    contactEmail: { type: String, default: "contact@afnanalam.dev" },
    contactPhone: { type: String, default: "" },
    location: { type: String, default: "Dhaka, Bangladesh" },
    businessAddress: { type: String, default: "Dhaka, Bangladesh" },
    businessTimezone: { type: String, default: "Asia/Dhaka" },
    defaultCurrency: { type: String, default: "BDT" },
    socialLinks: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      x: { type: String, default: "" },
      website: { type: String, default: "" },
    },
    footerHeadline: { type: String, default: "Let's Build Something Great." },
  },
  { timestamps: true }
);

const serviceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    shortDescription: { type: String, required: true },
    overview: { type: String, required: true },
    heroImageUrl: { type: String, default: "" },
    features: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    benefits: { type: [String], default: [] },
    deliverables: { type: [String], default: [] },
    processSteps: { type: [{ title: String, description: String }], default: [] },
    estimatedTimeline: { type: String, default: "2–6 weeks" },
    startingPriceMinor: { type: Number, default: null },
    currency: { type: String, default: "USD" },
    faqs: { type: [{ question: String, answer: String }], default: [] },
    status: { type: String, enum: ["draft", "published", "archived", "private"], default: "published" },
    displayOrder: { type: Number, default: 0 },
    seo: { type: seoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

const skillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "" },
    proficiency: { type: Number, min: 0, max: 100, default: 90 },
    featured: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const experienceSchema = new Schema(
  {
    organization: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    employmentType: { type: String, default: "Full-Time" },
    location: { type: String, default: "" },
    startDate: { type: String, required: true },
    endDate: { type: String, default: "" },
    isCurrent: { type: Boolean, default: false },
    responsibilities: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const educationSchema = new Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    summary: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const certificationSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issuedDate: { type: String, default: "" },
    credentialUrl: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const portfolioProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    shortDescription: { type: String, required: true },
    caseStudy: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    coverImageUrl: { type: String, default: "" },
    galleryUrls: { type: [String], default: [] },
    demoVideoUrl: { type: String, default: "" },
    technologies: { type: [String], default: [] },
    objectives: { type: [String], default: [] },
    problemStatement: { type: String, default: "" },
    proposedSolution: { type: String, default: "" },
    developmentProcess: { type: String, default: "" },
    keyFeatures: { type: [String], default: [] },
    technicalChallenges: { type: String, default: "" },
    outcomes: { type: [String], default: [] },
    liveUrl: { type: String, default: "" },
    githubUrl: { type: String, default: "" },
    completionDate: { type: String, default: "" },
    sourceClientProjectId: { type: Schema.Types.ObjectId, ref: "ClientProject", default: null },
    status: { type: String, enum: ["draft", "published", "archived", "private"], default: "draft", index: true },
    featured: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0 },
    seo: { type: seoSubSchema, default: () => ({}) },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const testimonialSchema = new Schema(
  {
    clientName: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    designation: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    review: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    relatedProjectSlug: { type: String, default: "" },
    approved: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const faqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true },
    category: { type: String, default: "General", index: true },
    published: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const blogPostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, required: true },
    contentHtml: { type: String, required: true },
    coverImageUrl: { type: String, default: "" },
    category: { type: String, default: "Engineering", index: true },
    tags: { type: [String], default: [], index: true },
    readingTimeMinutes: { type: Number, default: 5 },
    authorName: { type: String, default: "Afnan Alam Anan" },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "scheduled", "published", "archived"], default: "draft", index: true },
    scheduledFor: { type: Date, default: null },
    publishedAt: { type: Date, default: null },
    seo: { type: seoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

const mediaAssetSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    bucket: { type: String, required: true },
    objectKey: { type: String, required: true, unique: true },
    publicUrl: { type: String, default: "" },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    altText: { type: String, default: "" },
    category: { type: String, default: "general", index: true },
    visibility: { type: String, enum: ["public", "private"], default: "public", index: true },
    validationStatus: { type: String, enum: ["pending", "verified", "quarantined"], default: "pending" },
    referencedByCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SiteSettingsModel = getModel("SiteSettings", siteSettingsSchema);
export const ServiceModel = getModel("Service", serviceSchema);
export const SkillModel = getModel("Skill", skillSchema);
export const ExperienceModel = getModel("Experience", experienceSchema);
export const EducationModel = getModel("Education", educationSchema);
export const CertificationModel = getModel("Certification", certificationSchema);
export const PortfolioProjectModel = getModel("PortfolioProject", portfolioProjectSchema);
export const TestimonialModel = getModel("Testimonial", testimonialSchema);
export const FaqModel = getModel("Faq", faqSchema);
export const BlogPostModel = getModel("BlogPost", blogPostSchema);
export const MediaAssetModel = getModel("MediaAsset", mediaAssetSchema);
