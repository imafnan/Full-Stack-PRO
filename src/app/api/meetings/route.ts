import { bookMeetingSchema } from "@/validations";
import { connectDB, withTransaction } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { generateRandomToken, hashToken, requirePermission } from "@/lib/auth";
import { env } from "@/lib/env";
import { buildAtomicSlotBuckets } from "@/lib/booking-slots";
import { emailTemplates } from "@/lib/email-templates";
import { sendTransactionalEmail } from "@/lib/email";
import { createGoogleCalendarMeeting } from "@/lib/google-calendar";
import { BookingSlotModel, MeetingModel, MeetingTypeModel } from "@/models/Booking";
import { NotificationModel } from "@/models/System";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("bookings:read", request);
    await connectDB();
    const meetings = await MeetingModel.find().sort({ startAt: -1 }).lean();
    return apiOk(meetings);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseAndValidate(request, bookMeetingSchema);
    await connectDB();

    const meetingType = await MeetingTypeModel.findById(body.meetingTypeId);
    if (!meetingType || !meetingType.active) {
      throw AppApiError.notFound("Selected meeting type is unavailable");
    }

    const startAt = new Date(body.startAtUtc);
    if (Number.isNaN(startAt.getTime()) || startAt.getTime() < Date.now()) {
      throw AppApiError.badRequest("Selected meeting start time must be in the future");
    }
    const endAt = new Date(startAt.getTime() + meetingType.durationMinutes * 60_000);
    const buckets = buildAtomicSlotBuckets(
      startAt,
      endAt,
      meetingType.bufferBeforeMinutes,
      meetingType.bufferAfterMinutes
    );

    const rawManageToken = generateRandomToken(24);
    const created = await withTransaction(async (session) => {
      const [meeting] = await MeetingModel.create(
        [
          {
            meetingTypeId: meetingType._id,
            meetingTypeName: meetingType.name,
            name: body.name,
            email: body.email,
            phone: body.phone,
            company: body.company,
            projectNotes: body.projectNotes,
            timezone: body.timezone,
            startAt,
            endAt,
            status: meetingType.requiresApproval ? "pending" : "confirmed",
            manageTokenHash: hashToken(rawManageToken),
            manageTokenExpiresAt: new Date(endAt.getTime() + 7 * 86_400_000),
          },
        ],
        session ? { session } : undefined
      );
      if (!meeting) throw new Error("Failed to create meeting");

      try {
        await BookingSlotModel.insertMany(
          buckets.map((slotBucketUtc) => ({
            resourceKey: "primary",
            slotBucketUtc,
            meetingId: meeting._id,
          })),
          session ? { session } : {}
        );
      } catch (err: unknown) {
        if (typeof err === "object" && err !== null && "code" in err && (err as { code?: number }).code === 11000) {
          throw AppApiError.conflict("This slot was just reserved. Please pick another.", "SLOT_CONFLICT");
        }
        throw err;
      }
      return meeting;
    });

    const calendarResult = await createGoogleCalendarMeeting({
      summary: `${meetingType.name} — ${created.name}`,
      description: created.projectNotes || "Scheduled via AFNAN ALAM ANAN portfolio",
      startUtc: startAt,
      endUtc: endAt,
      attendeeEmail: created.email,
      timezone: created.timezone,
    });

    if (calendarResult.synced) {
      created.externalCalendarEventId = calendarResult.externalCalendarEventId ?? "";
      created.meetingUrl = calendarResult.meetingUrl ?? "";
      await created.save();
    }

    const manageUrl = `${env.NEXT_PUBLIC_SITE_URL}/shared/meeting/${rawManageToken}`;
    const rendered = emailTemplates.meetingConfirmation({
      name: created.name,
      meetingTitle: meetingType.name,
      formattedTime: startAt.toUTCString(),
      timezone: created.timezone,
      meetingUrl: created.meetingUrl || undefined,
      manageUrl,
    });
    const delivery = await sendTransactionalEmail({
      to: created.email,
      template: "meeting_confirmation",
      ...rendered,
    });

    await NotificationModel.create({
      audience: "admin",
      title: `New Meeting: ${meetingType.name}`,
      body: `${created.name} booked ${startAt.toUTCString()}`,
      type: "meeting",
      link: "/admin/meetings",
    });

    return apiOk(
      {
        meeting: {
          id: created._id.toString(),
          meetingTypeName: created.meetingTypeName,
          startAt: created.startAt,
          endAt: created.endAt,
          timezone: created.timezone,
          status: created.status,
          meetingUrl: created.meetingUrl,
        },
        manageUrl,
        calendarSynced: calendarResult.synced,
        emailStatus: delivery.status,
      },
      "Meeting booked successfully",
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
