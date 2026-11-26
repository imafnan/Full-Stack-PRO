import { connectDB } from "./mongodb";
import { isMongoConfigured } from "./env";
import {
  BlogPostModel,
  CertificationModel,
  EducationModel,
  ExperienceModel,
  FaqModel,
  PortfolioProjectModel,
  ServiceModel,
  SiteSettingsModel,
  SkillModel,
  TestimonialModel,
} from "@/models/Cms";

/**
 * Direct server-side data access for Next.js Server Components.
 * Queries MongoDB directly without any HTTP loopback — zero external backend required.
 * Gracefully returns null if MONGODB_URI is not configured yet.
 */
export async function fetchPublicApi<T>(path: string, _revalidate = 60): Promise<T | null> {
  if (!isMongoConfigured) return null;
  try {
    await connectDB();
    const [cleanPath, queryStr] = path.split("?");
    const params = new URLSearchParams(queryStr || "");

    if (cleanPath === "/public/settings") {
      return (await SiteSettingsModel.findOne({ singletonKey: "primary" }).lean()) as T;
    }
    if (cleanPath === "/public/projects") {
      const limit = Number(params.get("limit") || 24);
      return (await PortfolioProjectModel.find({ status: "published" })
        .sort({ featured: -1, displayOrder: 1, publishedAt: -1 })
        .limit(limit)
        .lean()) as T;
    }
    if (cleanPath?.startsWith("/public/projects/")) {
      const slug = cleanPath.replace("/public/projects/", "");
      const project = await PortfolioProjectModel.findOne({ slug, status: "published" }).lean();
      return (project ? { project } : null) as T;
    }
    if (cleanPath === "/public/services") {
      return (await ServiceModel.find({ status: "published" }).sort({ displayOrder: 1 }).lean()) as T;
    }
    if (cleanPath?.startsWith("/public/services/")) {
      const slug = cleanPath.replace("/public/services/", "");
      const service = await ServiceModel.findOne({ slug, status: "published" }).lean();
      return (service ? { service } : null) as T;
    }
    if (cleanPath === "/public/skills") {
      return (await SkillModel.find().sort({ category: 1, displayOrder: 1 }).lean()) as T;
    }
    if (cleanPath === "/public/experience") {
      const [experience, education, certifications] = await Promise.all([
        ExperienceModel.find().sort({ displayOrder: 1, startDate: -1 }).lean(),
        EducationModel.find().sort({ displayOrder: 1 }).lean(),
        CertificationModel.find().sort({ displayOrder: 1 }).lean(),
      ]);
      return { experience, education, certifications } as T;
    }
    if (cleanPath === "/public/testimonials") {
      return (await TestimonialModel.find({ approved: true }).sort({ featured: -1, displayOrder: 1 }).lean()) as T;
    }
    if (cleanPath === "/public/faqs") {
      return (await FaqModel.find({ published: true }).sort({ displayOrder: 1 }).lean()) as T;
    }
    if (cleanPath === "/public/blog") {
      const filter: Record<string, unknown> = { status: "published" };
      if (params.get("category")) filter.category = params.get("category");
      if (params.get("tag")) filter.tags = params.get("tag");
      const limit = Number(params.get("limit") || 20);
      return (await BlogPostModel.find(filter).sort({ featured: -1, publishedAt: -1 }).limit(limit).lean()) as T;
    }
    if (cleanPath?.startsWith("/public/blog/")) {
      const slug = cleanPath.replace("/public/blog/", "");
      const post = await BlogPostModel.findOne({ slug, status: "published" }).lean();
      return (post ? { post } : null) as T;
    }

    return null;
  } catch {
    return null;
  }
}
