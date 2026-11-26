import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { requireClientUser } from "@/lib/auth";
import { MilestoneModel } from "@/models/ClientProject";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireClientUser(request);
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { feedback?: string };
    await connectDB();

    const milestone = await MilestoneModel.findOne({ _id: id, clientId: user.clientId });
    if (!milestone) throw AppApiError.notFound("Milestone not found");

    milestone.status = "approved";
    milestone.approvedAt = new Date();
    milestone.approvedByUserId = new mongoose.Types.ObjectId(user.id);
    milestone.clientFeedback = body.feedback || "";
    await milestone.save();

    await NotificationModel.create({
      audience: "admin",
      title: `Milestone Approved: ${milestone.title}`,
      body: `${user.name} approved milestone "${milestone.title}".`,
      type: "milestone",
      link: "/admin/client-projects",
    });

    return apiOk(milestone, "Milestone approved");
  } catch (err) {
    return handleRouteError(err);
  }
}
