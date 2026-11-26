import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError } from "@/lib/api-response";
import { clearAuthCookies, hashToken, REFRESH_COOKIE_NAME } from "@/lib/auth";
import { SessionModel } from "@/models/User";

export const runtime = "nodejs";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refresh = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
    if (refresh) {
      await connectDB().catch(() => {});
      await SessionModel.updateOne(
        { refreshTokenHash: hashToken(refresh) },
        { $set: { revokedAt: new Date() } }
      ).catch(() => {});
    }
    const res = apiOk({ loggedOut: true }, "Logged out successfully");
    clearAuthCookies(res);
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
