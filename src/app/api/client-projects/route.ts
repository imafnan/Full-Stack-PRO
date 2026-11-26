import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { ClientProjectModel } from "@/models/ClientProject";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("projects:read", request);
    await connectDB();
    const projects = await ClientProjectModel.find()
      .populate("clientId", "name company email")
      .sort({ updatedAt: -1 })
      .lean();
    return apiOk(projects);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("projects:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const project = await ClientProjectModel.create(body);
    return apiOk(project, "Client project created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
