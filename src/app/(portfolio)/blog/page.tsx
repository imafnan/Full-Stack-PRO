import type { Metadata } from "next";
import Link from "next/link";
import { fetchPublicApi } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Blog & Technical Articles",
  description: "Architecture notes, full-stack guides, and 3D web engineering articles.",
};

export default async function BlogPage() {
  const posts = await fetchPublicApi<
    Array<{
      slug: string;
      title: string;
      excerpt: string;
      category?: string;
      tags?: string[];
      readingTimeMinutes?: number;
      publishedAt?: string;
    }>
  >("/public/blog?limit=20", 60);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        TECHNICAL JOURNAL
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        Blog & Engineering Articles
      </h1>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {posts && posts.length > 0 ? (
          posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 transition hover:border-[#801CFF]"
            >
              <div className="flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
                <span>{post.category || "Engineering"}</span>
                <span>{post.readingTimeMinutes || 5} min read</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold group-hover:text-[#801CFF]">
                {post.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--fg-muted)]">{post.excerpt}</p>
            </Link>
          ))
        ) : (
          <div className="md:col-span-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10">
            <h2 className="font-display text-xl font-bold">No Published Articles Yet</h2>
            <p className="mt-2 text-sm text-[var(--fg-muted)]">
              Create and publish technical articles in <strong>Admin → Blog</strong>. Draft and
              scheduled posts remain private until published.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
