import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { toSlug } from "@/lib/money";
import { ServiceModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();
    const items = await ServiceModel.find({ status: "published" }).sort({ displayOrder: 1 }).lean();
    return apiOk(items);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("cms:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const created = await ServiceModel.create({
      ...body,
      slug: body.slug || toSlug(String(body.title || "service")),
    });
    return apiOk(created, "Service created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
