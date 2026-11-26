import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { ClientModel } from "@/models/Crm";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("crm:read", request);
    await connectDB();
    const clients = await ClientModel.find().sort({ createdAt: -1 }).lean();
    return apiOk(clients);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("crm:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const client = await ClientModel.create(body);
    return apiOk(client, "Client created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
