import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { LeadModel } from "@/models/Crm";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("crm:read", request);
    await connectDB();
    const leads = await LeadModel.find().sort({ createdAt: -1 }).lean();
    return apiOk(leads);
  } catch (err) {
    return handleRouteError(err);
  }
}
