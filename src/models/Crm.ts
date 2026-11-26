import { Schema } from "mongoose";
import { getModel } from "@/lib/mongodb";

const clientSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    name: { type: String, required: true, trim: true },
    company: { type: String, default: "", trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true, index: true },
    phone: { type: String, default: "" },
    country: { type: String, default: "" },
    address: { type: String, default: "" },
    contactPerson: { type: String, default: "" },
    internalNotes: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive", "archived"], default: "active" },
  },
  { timestamps: true }
);

const leadSchema = new Schema(
  {
    referenceNumber: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    projectType: { type: String, default: "" },
    requiredServices: { type: [String], default: [] },
    requirements: { type: String, required: true },
    features: { type: [String], default: [] },
    objectives: { type: String, default: "" },
    budget: { type: Number, default: null },
    budgetRange: { type: String, default: "" },
    currency: { type: String, default: "USD" },
    deadline: { type: String, default: "" },
    referenceUrls: { type: [String], default: [] },
    attachmentKeys: { type: [String], default: [] },
    status: {
      type: String,
      enum: [
        "new_inquiry",
        "contacted",
        "meeting_scheduled",
        "proposal_sent",
        "negotiation",
        "accepted",
        "rejected",
        "converted",
      ],
      default: "new_inquiry",
      index: true,
    },
    followUpDate: { type: Date, default: null },
    internalNotes: { type: String, default: "" },
    convertedClientId: { type: Schema.Types.ObjectId, ref: "Client", default: null },
    convertedProjectId: { type: Schema.Types.ObjectId, ref: "ClientProject", default: null },
  },
  { timestamps: true }
);

const leadActivitySchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true, index: true },
    actorId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    type: { type: String, required: true },
    note: { type: String, required: true },
  },
  { timestamps: true }
);

const contactMessageSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    subject: { type: String, required: true },
    requiredService: { type: String, default: "" },
    estimatedBudget: { type: String, default: "" },
    message: { type: String, required: true },
    attachmentUrl: { type: String, default: "" },
    privacyConsent: { type: Boolean, required: true },
    status: { type: String, enum: ["new", "read", "replied", "archived"], default: "new", index: true },
    adminReply: { type: String, default: "" },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const newsletterSubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    consent: { type: Boolean, required: true },
    unsubscribeToken: { type: String, required: true, unique: true },
    status: { type: String, enum: ["subscribed", "unsubscribed"], default: "subscribed" },
    unsubscribedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const conversationSchema = new Schema(
  {
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "ClientProject", default: null },
    subject: { type: String, required: true },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const messageSchema = new Schema(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    senderUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    senderRole: { type: String, enum: ["admin", "client"], required: true },
    senderName: { type: String, required: true },
    body: { type: String, required: true },
    attachmentKeys: { type: [String], default: [] },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const ClientModel = getModel("Client", clientSchema);
export const LeadModel = getModel("Lead", leadSchema);
export const LeadActivityModel = getModel("LeadActivity", leadActivitySchema);
export const ContactMessageModel = getModel("ContactMessage", contactMessageSchema);
export const NewsletterSubscriberModel = getModel("NewsletterSubscriber", newsletterSubscriberSchema);
export const ConversationModel = getModel("Conversation", conversationSchema);
export const MessageModel = getModel("Message", messageSchema);
