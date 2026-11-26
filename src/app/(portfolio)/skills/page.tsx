import type { Metadata } from "next";
import { fetchPublicApi } from "@/lib/server-api";
import { defaultSkillsFallback } from "@/config/site.config";

export const metadata: Metadata = {
  title: "Skills & Technology Ecosystem",
  description: "Full-stack engineering capabilities across Frontend, Backend, Databases, Architecture, Cloud, 3D WebGL, and Security.",
};

export default async function SkillsPage() {
  const apiSkills = await fetchPublicApi<
    Array<{ name: string; category: string; description?: string; proficiency: number }>
  >("/public/skills", 60);
  const skills = apiSkills && apiSkills.length > 0 ? apiSkills : defaultSkillsFallback;

  const grouped = skills.reduce<Record<string, typeof skills>>((acc, item) => {
    const key = item.category || "General";
    acc[key] = acc[key] ? [...acc[key]!, item] : [item];
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        TECHNICAL CAPABILITIES
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        Skills & Technology Ecosystem
      </h1>
      <p className="mt-4 max-w-2xl text-sm text-[var(--fg-muted)] sm:text-base">
        Production-tested tools, frameworks, and architectural disciplines managed dynamically via
        the CMS.
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {Object.entries(grouped).map(([category, items]) => (
          <section
            key={category}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <h2 className="font-display text-xl font-bold">{category}</h2>
            <div className="mt-5 space-y-4">
              {items.map((skill) => (
                <div key={skill.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{skill.name}</span>
                    <span className="font-mono text-xs text-[#801CFF]">{skill.proficiency}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      className="h-full rounded-full bg-[#801CFF]"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
