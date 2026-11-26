import { HomeHero } from "@/components/sections/HomeHero";
import { HomeShowcaseSections } from "@/components/sections/HomeShowcaseSections";
import { fetchPublicApi } from "@/lib/server-api";
import { siteConfig } from "@/config/site.config";

export default async function HomePage() {
  const [settings, projects, services, skills, expData, testimonials, blog, faqs] =
    await Promise.all([
      fetchPublicApi<{
        heroHeadline?: string;
        heroSubheadline?: string;
        availabilityText?: string;
        aboutIntro?: string;
        aboutBio?: string;
        resumeUrl?: string;
      }>("/public/settings", 60),
      fetchPublicApi<
        Array<{
          slug: string;
          title: string;
          category: string;
          shortDescription: string;
          technologies: string[];
          liveUrl?: string;
          githubUrl?: string;
        }>
      >("/public/projects?limit=6", 60),
      fetchPublicApi<
        Array<{
          slug: string;
          title: string;
          shortDescription: string;
          estimatedTimeline?: string;
          technologies?: string[];
        }>
      >("/public/services", 60),
      fetchPublicApi<Array<{ name: string; category: string; proficiency: number }>>(
        "/public/skills",
        60
      ),
      fetchPublicApi<{
        experience: Array<{
          organization: string;
          designation: string;
          startDate: string;
          endDate?: string;
          isCurrent?: boolean;
          responsibilities?: string[];
        }>;
      }>("/public/experience", 60),
      fetchPublicApi<
        Array<{
          clientName: string;
          company?: string;
          designation?: string;
          review: string;
          rating: number;
        }>
      >("/public/testimonials", 60),
      fetchPublicApi<
        Array<{
          slug: string;
          title: string;
          excerpt: string;
          category?: string;
          readingTimeMinutes?: number;
        }>
      >("/public/blog?limit=3", 60),
      fetchPublicApi<Array<{ question: string; answer: string }>>("/public/faqs", 60),
    ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Afnan Alam Anan",
    jobTitle: siteConfig.roleTitle,
    url: siteConfig.siteUrl,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeHero
        headline={settings?.heroHeadline}
        subheadline={settings?.heroSubheadline}
        availabilityText={settings?.availabilityText}
        resumeUrl={settings?.resumeUrl || "/resume"}
      />
      <HomeShowcaseSections
        projects={projects ?? undefined}
        services={services ?? undefined}
        skills={skills ?? undefined}
        experiences={expData?.experience}
        testimonials={testimonials ?? undefined}
        articles={blog ?? undefined}
        faqs={faqs ?? undefined}
        aboutIntro={settings?.aboutIntro}
        aboutBio={settings?.aboutBio}
      />
    </>
  );
}
