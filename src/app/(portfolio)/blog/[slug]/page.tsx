import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { fetchPublicApi } from "@/lib/server-api";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchPublicApi<{
    post: {
      title: string;
      excerpt: string;
      contentHtml: string;
      category?: string;
      tags?: string[];
      authorName?: string;
      readingTimeMinutes?: number;
      publishedAt?: string;
    };
  }>(`/public/blog/${slug}`, 60);

  if (!data?.post) notFound();
  const { post } = data;

  return (
    <article className="mx-auto max-w-3xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--fg-muted)] hover:text-[#801CFF]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All Articles
      </Link>
      <div className="mt-6 flex items-center gap-3 font-mono text-xs text-[#801CFF]">
        <span>{post.category || "Engineering"}</span>
        <span>•</span>
        <span>{post.readingTimeMinutes || 5} min read</span>
      </div>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-base text-[var(--fg-muted)]">{post.excerpt}</p>
      <div
        className="prose prose-invert mt-10 max-w-none leading-relaxed"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />
    </article>
  );
}
