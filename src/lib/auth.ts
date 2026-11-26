import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { ROLE_PERMISSIONS, type AuthUser, type Permission, type RoleSlug } from "@/types";
import { env } from "./env";
import { connectDB } from "./mongodb";
import { AppApiError } from "./api-response";
import { UserModel } from "@/models/User";

export const ACCESS_COOKIE_NAME = "anan_access_token";
export const REFRESH_COOKIE_NAME = "anan_refresh_token";

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: RoleSlug;
  clientId?: string | null;
  sid: string;
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
  jti: string;
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function generateRandomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, `${env.AUTH_SECRET}:access`, { expiresIn: "15m" });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, `${env.AUTH_SECRET}:access`) as AccessTokenPayload;
}

export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, `${env.AUTH_SECRET}:refresh`, { expiresIn: "7d" });
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, `${env.AUTH_SECRET}:refresh`) as RefreshTokenPayload;
}

export function setAuthCookies(res: NextResponse, accessToken: string, refreshToken: string): void {
  const isProd = env.NODE_ENV === "production";
  res.cookies.set(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 15 * 60,
  });
  res.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 86_400,
  });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.delete(ACCESS_COOKIE_NAME);
  res.cookies.delete(REFRESH_COOKIE_NAME);
}

export async function getAuthenticatedUser(request?: Request): Promise<AuthUser | null> {
  let token: string | undefined;

  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }
  }
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  }
  if (!token) return null;

  try {
    const payload = verifyAccessToken(token);
    await connectDB();
    const user = await UserModel.findById(payload.sub)
      .select("_id name email roleSlug clientId status emailVerifiedAt")
      .lean();
    if (!user || user.status !== "active") return null;

    const roleSlug = user.roleSlug as RoleSlug;
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: roleSlug,
      permissions: ROLE_PERMISSIONS[roleSlug] ?? [],
      clientId: user.clientId ? user.clientId.toString() : null,
      status: user.status,
      emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
    };
  } catch {
    return null;
  }
}

export async function requireAuth(request?: Request): Promise<AuthUser> {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    throw AppApiError.unauthorized("Authentication required");
  }
  return user;
}

export async function requirePermission(
  permission: Permission | Permission[],
  request?: Request
): Promise<AuthUser> {
  const user = await requireAuth(request);
  if (user.role === "super_admin") return user;

  const list = Array.isArray(permission) ? permission : [permission];
  const ok = list.every((p) => user.permissions.includes(p));
  if (!ok) {
    throw AppApiError.forbidden("Insufficient permissions for this operation");
  }
  return user;
}

export async function requireClientUser(request?: Request): Promise<AuthUser & { clientId: string }> {
  const user = await requireAuth(request);
  if (user.role !== "client" || !user.clientId) {
    throw AppApiError.forbidden("Client portal access requires an active client account");
  }
  return user as AuthUser & { clientId: string };
}
