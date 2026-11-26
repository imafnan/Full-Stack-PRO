import bcrypt from "bcryptjs";
import { ROLE_PERMISSIONS, type RoleSlug } from "@/types";
import { loginSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError, parseAndValidate } from "@/lib/api-response";
import {
  generateRandomToken,
  hashToken,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
} from "@/lib/auth";
import { SessionModel, UserModel } from "@/models/User";
import { recordAuditLog } from "@/models/System";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await parseAndValidate(request, loginSchema);
    await connectDB();

    const user = await UserModel.findOne({ email: body.email }).select("+passwordHash");
    if (!user) throw AppApiError.unauthorized("Invalid email or password", "INVALID_CREDENTIALS");
    if (user.status !== "active") {
      throw AppApiError.forbidden("Account is suspended or inactive", "ACCOUNT_INACTIVE");
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) throw AppApiError.unauthorized("Invalid email or password", "INVALID_CREDENTIALS");

    const session = await SessionModel.create({
      userId: user._id,
      refreshTokenHash: "pending",
      userAgent: request.headers.get("user-agent") ?? "",
      expiresAt: new Date(Date.now() + 7 * 86_400_000),
    });

    const refreshToken = signRefreshToken({
      sub: user._id.toString(),
      sid: session._id.toString(),
      jti: generateRandomToken(16),
    });
    session.refreshTokenHash = hashToken(refreshToken);
    await session.save();

    const role = user.roleSlug as RoleSlug;
    const accessToken = signAccessToken({
      sub: user._id.toString(),
      email: user.email,
      role,
      clientId: user.clientId ? user.clientId.toString() : null,
      sid: session._id.toString(),
    });

    user.lastLoginAt = new Date();
    await user.save();

    await recordAuditLog({
      actorId: user._id.toString(),
      actorEmail: user.email,
      action: "auth.login",
      resourceType: "session",
      resourceId: session._id.toString(),
    });

    const res = apiOk(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role,
          permissions: ROLE_PERMISSIONS[role] ?? [],
          clientId: user.clientId ? user.clientId.toString() : null,
          status: user.status,
          emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
        },
      },
      "Authenticated successfully"
    );
    setAuthCookies(res, accessToken, refreshToken);
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
