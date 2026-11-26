import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { PortfolioProjectModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await connectDB();
    const project = await PortfolioProjectModel.findOne({ slug: id, status: "published" }).lean();
    if (!project) throw AppApiError.notFound("Project not found");
    return apiOk(project);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("cms:write", request);
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    await connectDB();
    const updated = await PortfolioProjectModel.findByIdAndUpdate(id, body, { new: true });
    if (!updated) throw AppApiError.notFound("Project not found");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${updated.slug}`);
    return apiOk(updated, "Project updated");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("cms:write", request);
    const { id } = await context.params;
    await connectDB();
    const updated = await PortfolioProjectModel.findByIdAndUpdate(
      id,
      { $set: { status: "published", publishedAt: new Date() } },
      { new: true }
    );
    if (!updated) throw AppApiError.notFound("Project not found");
    revalidatePath("/");
    revalidatePath("/projects");
    return apiOk(updated, "Project published");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("cms:write", request);
    const { id } = await context.params;
    await connectDB();
    const deleted = await PortfolioProjectModel.findByIdAndDelete(id);
    if (!deleted) throw AppApiError.notFound("Project not found");
    revalidatePath("/");
    revalidatePath("/projects");
    return apiOk({ deleted: true }, "Project deleted");
  } catch (err) {
    return handleRouteError(err);
  }
}
