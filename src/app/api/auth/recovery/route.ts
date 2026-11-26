import bcrypt from "bcryptjs";
import { acceptInvitationSchema, forgotPasswordSchema, resetPasswordSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { generateRandomToken, hashToken } from "@/lib/auth";
import { env } from "@/lib/env";
import { emailTemplates } from "@/lib/email-templates";
import { sendTransactionalEmail } from "@/lib/email";
import {
  InvitationModel,
  PasswordResetTokenModel,
  SessionModel,
  UserModel,
  VerificationTokenModel,
} from "@/models/User";
import { z } from "zod";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get("action") || "forgot";
    await connectDB();

    if (action === "forgot") {
      const { email } = await parseAndValidate(request, forgotPasswordSchema);
      const user = await UserModel.findOne({ email });
      if (user) {
        const raw = generateRandomToken(32);
        await PasswordResetTokenModel.create({
          userId: user._id,
          tokenHash: hashToken(raw),
          expiresAt: new Date(Date.now() + 30 * 60_000),
        });
        const rendered = emailTemplates.passwordReset({
          resetUrl: `${env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${raw}`,
        });
        await sendTransactionalEmail({ to: user.email, template: "password_reset", ...rendered });
      }
      return apiOk({ accepted: true }, "If an account exists, a reset link has been queued.");
    }

    if (action === "reset") {
      const { token, password } = await parseAndValidate(request, resetPasswordSchema);
      const rec = await PasswordResetTokenModel.findOne({
        tokenHash: hashToken(token),
        usedAt: null,
        expiresAt: { $gt: new Date() },
      });
      if (!rec) throw AppApiError.badRequest("Invalid or expired reset token");
      const passwordHash = await bcrypt.hash(password, 12);
      await UserModel.updateOne({ _id: rec.userId }, { $set: { passwordHash } });
      rec.usedAt = new Date();
      await rec.save();
      await SessionModel.updateMany({ userId: rec.userId }, { $set: { revokedAt: new Date() } });
      return apiOk({ reset: true }, "Password updated successfully");
    }

    if (action === "accept-invitation") {
      const body = await parseAndValidate(request, acceptInvitationSchema);
      const invite = await InvitationModel.findOne({
        tokenHash: hashToken(body.token),
        acceptedAt: null,
        expiresAt: { $gt: new Date() },
      });
      if (!invite) throw AppApiError.badRequest("Invitation link is invalid or expired");
      const exists = await UserModel.findOne({ email: invite.email });
      if (exists) throw AppApiError.conflict("An account with this email already exists");

      const passwordHash = await bcrypt.hash(body.password, 12);
      const user = await UserModel.create({
        name: body.name,
        email: invite.email,
        passwordHash,
        roleSlug: invite.roleSlug,
        clientId: invite.clientId,
        status: "active",
        emailVerifiedAt: new Date(),
      });
      invite.acceptedAt = new Date();
      await invite.save();
      return apiOk({ userId: user._id }, "Invitation accepted", 201);
    }

    if (action === "verify-email") {
      const { token } = await parseAndValidate(request, z.object({ token: z.string().min(16) }));
      const rec = await VerificationTokenModel.findOne({
        tokenHash: hashToken(token),
        usedAt: null,
        expiresAt: { $gt: new Date() },
      });
      if (!rec) throw AppApiError.badRequest("Invalid or expired verification token");
      await UserModel.updateOne({ _id: rec.userId }, { $set: { emailVerifiedAt: new Date() } });
      rec.usedAt = new Date();
      await rec.save();
      return apiOk({ verified: true }, "Email verified");
    }

    throw AppApiError.badRequest("Unknown auth recovery action");
  } catch (err) {
    return handleRouteError(err);
  }
}
