import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { env } from "@/lib/env";
import { generateAvailableSlots } from "@/lib/booking-slots";
import {
  AvailabilityModel,
  BlockedDateModel,
  MeetingModel,
  MeetingTypeModel,
} from "@/models/Booking";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await connectDB();
    const url = new URL(request.url);

    if (url.searchParams.get("typesOnly") === "true") {
      const types = await MeetingTypeModel.find({ active: true }).sort({ displayOrder: 1 }).lean();
      return apiOk(types);
    }

    const dateIso = url.searchParams.get("date") || new Date().toISOString().slice(0, 10);
    const meetingTypeId = url.searchParams.get("meetingTypeId") || undefined;

    const [availability, blocked, meetingType, meetingTypes] = await Promise.all([
      AvailabilityModel.findOne({ singletonKey: "primary" }).lean(),
      BlockedDateModel.findOne({ dateIso }).lean(),
      meetingTypeId
        ? MeetingTypeModel.findById(meetingTypeId).lean()
        : MeetingTypeModel.findOne({ active: true }).lean(),
      MeetingTypeModel.find({ active: true }).sort({ displayOrder: 1 }).lean(),
    ]);

    const dayOfWeek = new Date(`${dateIso}T00:00:00Z`).getUTCDay();
    const daySchedule = availability?.weeklySchedule?.find(
      (d: { dayOfWeek?: number | null }) => d.dayOfWeek === dayOfWeek
    );
    const windows =
      daySchedule?.enabled && Array.isArray(daySchedule.windows)
        ? daySchedule.windows.map((w: { startMinutes?: number | null; endMinutes?: number | null }) => ({
            startMinutes: w.startMinutes ?? 600,
            endMinutes: w.endMinutes ?? 1080,
          }))
        : [];

    const dayStart = new Date(`${dateIso}T00:00:00Z`);
    const existingMeetings = await MeetingModel.find({
      status: { $in: ["pending", "confirmed", "rescheduled"] },
      startAt: {
        $gte: new Date(dayStart.getTime() - 24 * 3_600_000),
        $lte: new Date(dayStart.getTime() + 48 * 3_600_000),
      },
    })
      .select("startAt endAt")
      .lean();

    const slots = generateAvailableSlots({
      dateIso,
      timezoneOffsetMinutes: availability?.timezoneOffsetMinutes ?? 360,
      windows,
      durationMinutes: meetingType?.durationMinutes ?? 30,
      bufferBeforeMinutes: meetingType?.bufferBeforeMinutes ?? 0,
      bufferAfterMinutes: meetingType?.bufferAfterMinutes ?? 15,
      minNoticeMinutes: availability?.minNoticeMinutes ?? 240,
      nowUtc: new Date(),
      bookedIntervals: existingMeetings.map((m) => ({
        startUtc: new Date(m.startAt),
        endUtc: new Date(m.endAt),
      })),
      isBlockedDate: Boolean(blocked),
    });

    return apiOk({
      dateIso,
      businessTimezone: availability?.businessTimezone ?? env.BUSINESS_TIMEZONE,
      meetingTypes,
      slots,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requirePermission("bookings:write", request);
    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const updated = await AvailabilityModel.findOneAndUpdate(
      { singletonKey: "primary" },
      { $set: body },
      { upsert: true, new: true }
    );
    return apiOk(updated, "Availability updated");
  } catch (err) {
    return handleRouteError(err);
  }
}
