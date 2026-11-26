import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requireClientUser } from "@/lib/auth";
import { ClientProjectModel, MilestoneModel } from "@/models/ClientProject";
import { InvoiceModel, QuotationModel } from "@/models/Finance";
import { MeetingModel } from "@/models/Booking";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const user = await requireClientUser(request);
    await connectDB();

    const [projects, milestones, invoices, quotations, meetings, unreadNotifications] =
      await Promise.all([
        ClientProjectModel.find({ clientId: user.clientId }).select("-internalNotes").sort({ updatedAt: -1 }).lean(),
        MilestoneModel.find({ clientId: user.clientId }).sort({ dueDate: 1 }).limit(15).lean(),
        InvoiceModel.find({ clientId: user.clientId, status: { $ne: "draft" } }).sort({ issueDate: -1 }).limit(15).lean(),
        QuotationModel.find({ clientId: user.clientId, status: { $ne: "draft" } }).sort({ createdAt: -1 }).limit(15).lean(),
        MeetingModel.find({ $or: [{ clientId: user.clientId }, { email: user.email }] }).sort({ startAt: -1 }).limit(10).lean(),
        NotificationModel.countDocuments({ recipientUserId: user.id, readAt: null }),
      ]);

    const activeProjects = projects.filter((p) => !["completed", "cancelled"].includes(p.status));
    const unpaidBalanceMinor = invoices
      .filter((inv) => ["sent", "partially_paid", "overdue"].includes(inv.status))
      .reduce((sum, inv) => sum + (inv.balanceMinor ?? 0), 0);

    return apiOk({
      summary: {
        activeProjectsCount: activeProjects.length,
        totalProjectsCount: projects.length,
        pendingApprovalsCount: milestones.filter((m) => m.status === "awaiting_approval").length,
        unpaidBalanceMinor,
        unreadNotifications,
      },
      projects,
      milestones,
      invoices,
      quotations,
      meetings,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
