import { Schema } from "mongoose";
import { getModel } from "@/lib/mongodb";

const meetingTypeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    durationMinutes: { type: Number, required: true, min: 15, max: 180, default: 30 },
    bufferBeforeMinutes: { type: Number, default: 0 },
    bufferAfterMinutes: { type: Number, default: 15 },
    locationLabel: { type: String, default: "Google Meet / Video Call" },
    requiresApproval: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const availabilitySchema = new Schema(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    businessTimezone: { type: String, default: "Asia/Dhaka" },
    timezoneOffsetMinutes: { type: Number, default: 360 },
    minNoticeMinutes: { type: Number, default: 240 },
    maxBookingsPerDay: { type: Number, default: 6 },
    cancellationPolicy: {
      type: String,
      default: "Meetings may be rescheduled or cancelled at least 4 hours prior to start time.",
    },
    weeklySchedule: {
      type: [
        {
          dayOfWeek: { type: Number, min: 0, max: 6 },
          enabled: { type: Boolean, default: true },
          windows: { type: [{ startMinutes: Number, endMinutes: Number }], default: [] },
        },
      ],
      default: [
        { dayOfWeek: 0, enabled: true, windows: [{ startMinutes: 600, endMinutes: 1080 }] },
        { dayOfWeek: 1, enabled: true, windows: [{ startMinutes: 600, endMinutes: 1080 }] },
        { dayOfWeek: 2, enabled: true, windows: [{ startMinutes: 600, endMinutes: 1080 }] },
        { dayOfWeek: 3, enabled: true, windows: [{ startMinutes: 600, endMinutes: 1080 }] },
        { dayOfWeek: 4, enabled: true, windows: [{ startMinutes: 600, endMinutes: 1080 }] },
        { dayOfWeek: 5, enabled: false, windows: [] },
        { dayOfWeek: 6, enabled: false, windows: [] },
      ],
    },
  },
  { timestamps: true }
);

const blockedDateSchema = new Schema(
  {
    dateIso: { type: String, required: true, unique: true },
    reason: { type: String, default: "Unavailable" },
  },
  { timestamps: true }
);

const meetingSchema = new Schema(
  {
    clientId: { type: Schema.Types.ObjectId, ref: "Client", default: null, index: true },
    meetingTypeId: { type: Schema.Types.ObjectId, ref: "MeetingType", required: true },
    meetingTypeName: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    projectNotes: { type: String, default: "" },
    timezone: { type: String, default: "Asia/Dhaka" },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled", "rescheduled"],
      default: "confirmed",
      index: true,
    },
    meetingUrl: { type: String, default: "" },
    externalCalendarEventId: { type: String, default: "" },
    manageTokenHash: { type: String, required: true, unique: true },
    manageTokenExpiresAt: { type: Date, required: true },
    cancellationReason: { type: String, default: "" },
  },
  { timestamps: true }
);

const bookingSlotSchema = new Schema(
  {
    resourceKey: { type: String, default: "primary", required: true },
    slotBucketUtc: { type: Date, required: true },
    meetingId: { type: Schema.Types.ObjectId, ref: "Meeting", required: true, index: true },
  },
  { timestamps: true }
);
bookingSlotSchema.index({ resourceKey: 1, slotBucketUtc: 1 }, { unique: true });

export const MeetingTypeModel = getModel("MeetingType", meetingTypeSchema);
export const AvailabilityModel = getModel("Availability", availabilitySchema);
export const BlockedDateModel = getModel("BlockedDate", blockedDateSchema);
export const MeetingModel = getModel("Meeting", meetingSchema);
export const BookingSlotModel = getModel("BookingSlot", bookingSlotSchema);
