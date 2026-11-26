import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { cancelGoogleCalendarMeeting } from "@/lib/google-calendar";
import { BookingSlotModel, MeetingModel } from "@/models/Booking";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("bookings:write", request);
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { action?: string; reason?: string };
    await connectDB();

    const meeting = await MeetingModel.findById(id);
    if (!meeting) throw AppApiError.notFound("Meeting not found");

    if (body.action === "confirm") {
      meeting.status = "confirmed";
      await meeting.save();
      return apiOk(meeting, "Meeting confirmed");
    }

    if (body.action === "cancel") {
      meeting.status = "cancelled";
      meeting.cancellationReason = body.reason || "Cancelled by administrator";
      await meeting.save();
      await BookingSlotModel.deleteMany({ meetingId: meeting._id });
      await cancelGoogleCalendarMeeting(meeting.externalCalendarEventId);
      return apiOk(meeting, "Meeting cancelled and slot released");
    }

    throw AppApiError.badRequest("Invalid meeting action");
  } catch (err) {
    return handleRouteError(err);
  }
}
