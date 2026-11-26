import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { hashToken } from "@/lib/auth";
import { cancelGoogleCalendarMeeting } from "@/lib/google-calendar";
import { BookingSlotModel, MeetingModel } from "@/models/Booking";
import { InvoiceModel, QuotationModel } from "@/models/Finance";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ kind: string; token: string }> }
) {
  try {
    const { kind, token } = await context.params;
    const tokenHash = hashToken(token);
    await connectDB();

    if (kind === "invoice") {
      const inv = await InvoiceModel.findOne({
        shareTokenHash: tokenHash,
        shareTokenExpiresAt: { $gt: new Date() },
      })
        .select("-shareTokenHash")
        .lean();
      if (!inv) throw AppApiError.notFound("Invoice link is invalid or expired");
      return apiOk(inv);
    }

    if (kind === "quotation") {
      const q = await QuotationModel.findOne({
        shareTokenHash: tokenHash,
        shareTokenExpiresAt: { $gt: new Date() },
      })
        .select("-shareTokenHash")
        .lean();
      if (!q) throw AppApiError.notFound("Proposal link is invalid or expired");
      return apiOk(q);
    }

    if (kind === "meeting") {
      const m = await MeetingModel.findOne({
        manageTokenHash: tokenHash,
        manageTokenExpiresAt: { $gt: new Date() },
      })
        .select("-manageTokenHash")
        .lean();
      if (!m) throw AppApiError.notFound("Meeting link is invalid or expired");
      return apiOk(m);
    }

    throw AppApiError.notFound("Unknown shared resource");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ kind: string; token: string }> }
) {
  try {
    const { kind, token } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { action?: string; reason?: string };
    const tokenHash = hashToken(token);
    await connectDB();

    if (kind === "quotation") {
      const q = await QuotationModel.findOne({
        shareTokenHash: tokenHash,
        shareTokenExpiresAt: { $gt: new Date() },
      });
      if (!q) throw AppApiError.notFound("Proposal link is invalid or expired");
      if (q.status !== "sent") throw AppApiError.badRequest("Proposal cannot be modified in current state");

      if (body.action === "accept") {
        q.status = "accepted";
        q.acceptedAt = new Date();
        await q.save();
        await NotificationModel.create({
          audience: "admin",
          title: `Proposal ${q.quotationNumber} Accepted`,
          body: `${q.clientSnapshot?.name || "Client"} accepted "${q.projectTitle}".`,
          type: "quotation",
          link: "/admin/quotations",
        });
        return apiOk({ status: q.status }, "Proposal accepted");
      }
      if (body.action === "reject") {
        q.status = "rejected";
        q.rejectedAt = new Date();
        q.rejectionReason = body.reason || "";
        await q.save();
        return apiOk({ status: q.status }, "Proposal declined");
      }
      throw AppApiError.badRequest("Invalid action");
    }

    if (kind === "meeting" && body.action === "cancel") {
      const m = await MeetingModel.findOne({
        manageTokenHash: tokenHash,
        manageTokenExpiresAt: { $gt: new Date() },
      });
      if (!m) throw AppApiError.notFound("Meeting link is invalid or expired");
      m.status = "cancelled";
      m.cancellationReason = body.reason || "Cancelled via shared link";
      await m.save();
      await BookingSlotModel.deleteMany({ meetingId: m._id });
      await cancelGoogleCalendarMeeting(m.externalCalendarEventId);
      return apiOk({ status: "cancelled" }, "Meeting cancelled and slot released");
    }

    throw AppApiError.badRequest("Unsupported action");
  } catch (err) {
    return handleRouteError(err);
  }
}
