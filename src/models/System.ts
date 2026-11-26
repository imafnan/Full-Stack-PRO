import { Schema } from "mongoose";
import { getModel } from "@/lib/mongodb";

const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    actorEmail: { type: String, default: "system" },
    action: { type: String, required: true, index: true },
    resourceType: { type: String, required: true, index: true },
    resourceId: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const notificationSchema = new Schema(
  {
    recipientUserId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    audience: { type: String, enum: ["admin", "client"], default: "admin", index: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    type: { type: String, default: "info" },
    link: { type: String, default: "" },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const emailLogSchema = new Schema(
  {
    to: { type: String, required: true, index: true },
    subject: { type: String, required: true },
    template: { type: String, default: "custom" },
    provider: { type: String, enum: ["resend", "unconfigured"], default: "unconfigured" },
    status: {
      type: String,
      enum: ["queued", "sent", "failed", "unconfigured"],
      default: "queued",
      index: true,
    },
    providerMessageId: { type: String, default: "" },
    errorMessage: { type: String, default: "" },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const backgroundJobSchema = new Schema(
  {
    type: { type: String, required: true, index: true },
    idempotencyKey: { type: String, unique: true, sparse: true },
    payload: { type: Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
      index: true,
    },
    runAt: { type: Date, default: Date.now, index: true },
    attempts: { type: Number, default: 0 },
    lastError: { type: String, default: "" },
  },
  { timestamps: true }
);

const analyticsEventSchema = new Schema(
  {
    eventType: {
      type: String,
      enum: [
        "page_view",
        "project_view",
        "service_view",
        "contact_conversion",
        "meeting_booking",
        "project_inquiry",
      ],
      required: true,
      index: true,
    },
    path: { type: String, required: true, index: true },
    entitySlug: { type: String, default: "" },
    referrerHost: { type: String, default: "direct" },
    deviceCategory: { type: String, enum: ["desktop", "tablet", "mobile", "unknown"], default: "desktop" },
    visitorHash: { type: String, default: "" },
  },
  { timestamps: true }
);
analyticsEventSchema.index({ createdAt: -1, eventType: 1 });

const seoSettingSchema = new Schema(
  {
    routeKey: { type: String, required: true, unique: true },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    noIndex: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const AuditLogModel = getModel("AuditLog", auditLogSchema);
export const NotificationModel = getModel("Notification", notificationSchema);
export const EmailLogModel = getModel("EmailLog", emailLogSchema);
export const BackgroundJobModel = getModel("BackgroundJob", backgroundJobSchema);
export const AnalyticsEventModel = getModel("AnalyticsEvent", analyticsEventSchema);
export const SeoSettingModel = getModel("SeoSetting", seoSettingSchema);

export async function recordAuditLog(params: {
  actorId?: string | null;
  actorEmail?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await AuditLogModel.create({
      actorId: params.actorId || null,
      actorEmail: params.actorEmail || "system",
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId || "",
      ipAddress: params.ipAddress || "",
      metadata: params.metadata || {},
    });
  } catch {
    // non-fatal
  }
}
