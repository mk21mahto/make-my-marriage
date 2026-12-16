import { createHash, createHmac, randomBytes } from "node:crypto";
import type { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { serverEnv } from "@/lib/env";
import { SessionModel } from "@/modules/auth/models/session";
import { UserModel } from "@/modules/auth/models/user";
import { getMongooseConnection } from "@/infrastructure/database/mongoose";

const SESSION_COOKIE_NAME = "mmm_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30;

function getAuthSecret() {
  if (!serverEnv.AUTH_SECRET) {
    throw new Error("AUTH_SECRET is not configured.");
  }

  return serverEnv.AUTH_SECRET;
}

export function hashSessionToken(token: string) {
  return createHmac("sha256", getAuthSecret()).update(token).digest("hex");
}

export function hashPasswordResetValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function createSession(userId: string) {
  await getMongooseConnection();

  const rawToken = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await SessionModel.create({ userId, tokenHash: hashSessionToken(rawToken), expiresAt });

  return { rawToken, expiresAt };
}

export function setSessionCookie(response: NextResponse, rawToken: string, expiresAt: Date) {
  response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    await getMongooseConnection();
    await SessionModel.deleteOne({ tokenHash: hashSessionToken(rawToken) });
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!rawToken) {
    return null;
  }

  await getMongooseConnection();
  const session = await SessionModel.findOne({ tokenHash: hashSessionToken(rawToken), expiresAt: { $gt: new Date() } }).lean();

  if (!session) {
    return null;
  }

  const user = await UserModel.findById(session.userId).select("name email emailId").lean();
  if (!user || !(user.email ?? user.emailId)) {
    return null;
  }

  return { id: user._id.toString(), name: user.name ?? "", email: user.email ?? user.emailId! };
}

export { SESSION_COOKIE_NAME };
