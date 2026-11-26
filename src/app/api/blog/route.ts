import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { toSlug } from "@/lib/money";
import { BlogPostModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();
    const posts = await BlogPostModel.find({ status: "published" })
      .sort({ featured: -1, publishedAt: -1 })
      .lean();
    return apiOk(posts);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("cms:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const created = await BlogPostModel.create({
      ...body,
      slug: body.slug || toSlug(String(body.title || "post")),
    });
    return apiOk(created, "Blog post created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
