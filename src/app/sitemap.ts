import type { MetadataRoute } from "next";
import { siteConfig, defaultServicesFallback } from "@/config/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.siteUrl.replace(/\/$/, "");
  const staticRoutes = [
    "",
    "/about",
    "/skills",
    "/experience",
    "/services",
    "/projects",
    "/blog",
    "/contact",
    "/book-meeting",
    "/start-project",
    "/resume",
    "/privacy-policy",
    "/terms",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    })),
    ...defaultServicesFallback.map((svc) => ({
      url: `${base}/services/${svc.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
