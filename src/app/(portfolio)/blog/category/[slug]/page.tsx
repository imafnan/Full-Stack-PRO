import Link from "next/link";
import { fetchPublicApi } from "@/lib/server-api";

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await fetchPublicApi<
    Array<{ slug: string; title: string; excerpt: string; readingTimeMinutes?: number }>
  >(`/public/blog?category=${encodeURIComponent(slug)}`, 60);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">CATEGORY</span>
      <h1 className="mt-2 font-display text-4xl font-bold capitalize">{slug.replaceAll("-", " ")}</h1>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {posts?.length ? (
          posts.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 hover:border-[#801CFF]"
            >
              <h2 className="font-display text-xl font-bold">{p.title}</h2>
              <p className="mt-2 text-sm text-[var(--fg-muted)]">{p.excerpt}</p>
            </Link>
          ))
        ) : (
          <p className="text-sm text-[var(--fg-muted)]">No published articles in this category yet.</p>
        )}
      </div>
    </div>
  );
}
