import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { CertificationModel, EducationModel, ExperienceModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();
    const [experience, education, certifications] = await Promise.all([
      ExperienceModel.find().sort({ displayOrder: 1, startDate: -1 }).lean(),
      EducationModel.find().sort({ displayOrder: 1 }).lean(),
      CertificationModel.find().sort({ displayOrder: 1 }).lean(),
    ]);
    return apiOk({ experience, education, certifications });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission("cms:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    return apiOk(await ExperienceModel.create(body), "Experience added", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
