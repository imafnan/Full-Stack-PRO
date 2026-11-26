import { revalidatePath } from "next/cache";
import { portfolioProjectSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { toSlug } from "@/lib/money";
import { PortfolioProjectModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await connectDB();
    const url = new URL(request.url);
    const scope = url.searchParams.get("scope");

    if (scope === "admin") {
      await requirePermission("cms:read", request);
      const items = await PortfolioProjectModel.find()
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean();
      return apiOk(items);
    }

    const filter: Record<string, unknown> = { status: "published" };
    const category = url.searchParams.get("category");
    if (category) filter.category = category;
    const items = await PortfolioProjectModel.find(filter)
      .sort({ featured: -1, displayOrder: 1, publishedAt: -1 })
      .lean();
    return apiOk(items);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("cms:write", request);
    const body = await parseAndValidate(request, portfolioProjectSchema);
    await connectDB();

    const slug = body.slug ? toSlug(body.slug) : toSlug(body.title);
    const project = await PortfolioProjectModel.create({
      ...body,
      slug,
      publishedAt: body.status === "published" ? new Date() : null,
    });
    revalidatePath("/");
    revalidatePath("/projects");
    return apiOk(project, "Portfolio project created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
