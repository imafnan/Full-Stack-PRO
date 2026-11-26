import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { toSlug } from "@/lib/money";
import { ClientProjectModel } from "@/models/ClientProject";
import { PortfolioProjectModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("projects:write", request);
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    await connectDB();
    const updated = await ClientProjectModel.findByIdAndUpdate(id, body, { new: true });
    if (!updated) throw AppApiError.notFound("Client project not found");
    return apiOk(updated, "Client project updated");
  } catch (err) {
    return handleRouteError(err);
  }
}

// POST creates a DRAFT public portfolio case study (never auto-publishes client confidential info)
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission(["projects:write", "cms:write"], request);
    const { id } = await context.params;
    await connectDB();
    const cp = await ClientProjectModel.findById(id).lean();
    if (!cp) throw AppApiError.notFound("Client project not found");
    const draft = await PortfolioProjectModel.create({
      title: cp.title,
      slug: toSlug(`${cp.title}-${Date.now().toString(36)}`),
      category: "Web Applications",
      shortDescription: "Draft case study converted from completed delivery. Review and sanitize before publishing.",
      sourceClientProjectId: cp._id,
      status: "draft",
      featured: false,
    });
    return apiOk(draft, "Draft portfolio case study created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
