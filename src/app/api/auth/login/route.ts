import { loginSchema } from "@/modules/auth/schemas/auth-schemas";
import { AuthServiceError, loginUser } from "@/modules/auth/services/auth-service";
import { errorResponse } from "@/lib/api/response";
import { setSessionCookie } from "@/lib/auth/session";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await request.json());
    const { user, session } = await loginUser(input);
    const response = NextResponse.json({ success: true, data: user });
    setSessionCookie(response, session.rawToken, session.expiresAt);
    return response;
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return errorResponse(error.code, error.message, error.code === "AUTH_CONFIGURATION_MISSING" ? 503 : 401);
    }

    if (error instanceof ZodError) {
      return errorResponse("INVALID_REQUEST", error.issues[0]?.message ?? "Please enter a valid email and password.", 400);
    }

    console.error("Login failed:", getSafeErrorMessage(error));
    return errorResponse("LOGIN_UNAVAILABLE", "Login is temporarily unavailable. Please try again.", 503);
  }
}

function getSafeErrorMessage(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : "Unknown login error";
}
import { ZodError } from "zod";
