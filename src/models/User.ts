import { Schema } from "mongoose";
import { getModel } from "@/lib/mongodb";

const roleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: ["super_admin", "admin", "content_editor", "project_manager", "client"],
    },
    description: { type: String, default: "" },
    permissions: { type: [String], default: [] },
  },
  { timestamps: true }
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    roleId: { type: Schema.Types.ObjectId, ref: "Role" },
    roleSlug: {
      type: String,
      required: true,
      enum: ["super_admin", "admin", "content_editor", "project_manager", "client"],
      default: "client",
    },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", default: null },
    status: { type: String, enum: ["active", "suspended", "pending"], default: "active" },
    emailVerifiedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const sessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    refreshTokenHash: { type: String, required: true, unique: true },
    userAgent: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
    revokedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const passwordResetTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    usedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const verificationTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    usedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
verificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const invitationSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    roleSlug: {
      type: String,
      enum: ["admin", "content_editor", "project_manager", "client"],
      default: "client",
    },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", default: null },
    invitedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true },
    acceptedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RoleModel = getModel("Role", roleSchema);
export const UserModel = getModel("User", userSchema);
export const SessionModel = getModel("Session", sessionSchema);
export const PasswordResetTokenModel = getModel("PasswordResetToken", passwordResetTokenSchema);
export const VerificationTokenModel = getModel("VerificationToken", verificationTokenSchema);
export const InvitationModel = getModel("Invitation", invitationSchema);
