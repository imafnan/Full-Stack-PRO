import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { SiteSettingsModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();
    const settings = await SiteSettingsModel.findOneAndUpdate(
      { singletonKey: "primary" },
      { $setOnInsert: { singletonKey: "primary" } },
      { upsert: true, new: true }
    ).lean();
    return apiOk(settings);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("settings:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const updated = await SiteSettingsModel.findOneAndUpdate(
      { singletonKey: "primary" },
      { $set: body },
      { upsert: true, new: true, runValidators: true }
    ).lean();
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/resume");
    revalidatePath("/contact");
    return apiOk(updated, "Site settings saved");
  } catch (err) {
    return handleRouteError(err);
  }
}
