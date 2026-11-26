import { Schema } from "mongoose";
import { getModel } from "@/lib/mongodb";

const clientProjectSchema = new Schema(
  {
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    title: { type: String, required: true, trim: true },
    requirements: { type: String, default: "" },
    scope: { type: String, default: "" },
    budgetMinor: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    startDate: { type: Date, default: null },
    deadline: { type: Date, default: null },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    status: {
      type: String,
      enum: ["planning", "designing", "development", "testing", "review", "completed", "on_hold", "cancelled"],
      default: "planning",
      index: true,
    },
    projectManagerId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    assignedUserIds: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
    attachmentKeys: { type: [String], default: [] },
    internalNotes: { type: String, default: "" },
    clientVisibleUpdates: {
      type: [{ message: String, createdAt: { type: Date, default: Date.now }, authorName: String }],
      default: [],
    },
  },
  { timestamps: true }
);

const taskSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "ClientProject", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: { type: String, enum: ["todo", "in_progress", "in_review", "done"], default: "todo", index: true },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    assigneeId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    dueDate: { type: Date, default: null },
    clientVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const milestoneSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "ClientProject", required: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    deliverables: { type: [String], default: [] },
    dueDate: { type: Date, default: null },
    amountMinor: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "awaiting_approval", "approved", "revision_requested"],
      default: "pending",
      index: true,
    },
    approvedAt: { type: Date, default: null },
    approvedByUserId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    clientFeedback: { type: String, default: "" },
  },
  { timestamps: true }
);

export const ClientProjectModel = getModel("ClientProject", clientProjectSchema);
export const TaskModel = getModel("Task", taskSchema);
export const MilestoneModel = getModel("Milestone", milestoneSchema);
