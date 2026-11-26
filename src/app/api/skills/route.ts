import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { SkillModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();
    const skills = await SkillModel.find().sort({ category: 1, displayOrder: 1 }).lean();
    return apiOk(skills);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("cms:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    return apiOk(await SkillModel.create(body), "Skill created", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
