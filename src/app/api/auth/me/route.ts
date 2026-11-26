import { apiOk, handleRouteError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);
    return apiOk({ user }, "Current user retrieved");
  } catch (err) {
    return handleRouteError(err);
  }
}
