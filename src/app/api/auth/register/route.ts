import { registerSchema } from "@/modules/auth/schemas/auth-schemas";
import { AuthServiceError, registerUser } from "@/modules/auth/services/auth-service";
import { errorResponse } from "@/lib/api/response";
import { setSessionCookie } from "@/lib/auth/session";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const input = registerSchema.parse(await request.json());
    const { user, session } = await registerUser(input);
    const response = NextResponse.json({ success: true, data: user }, { status: 201 });
    setSessionCookie(response, session.rawToken, session.expiresAt);
    return response;
  } catch (error) {
    if (error instanceof AuthServiceError) {
      const status = error.code === "EMAIL_ALREADY_REGISTERED" ? 409 : error.code === "AUTH_CONFIGURATION_MISSING" ? 503 : 401;
      return errorResponse(error.code, error.message, status);
    }

    if (error instanceof ZodError) {
      return errorResponse("INVALID_REQUEST", error.issues[0]?.message ?? "Please check the submitted registration details.", 400);
    }

    if (isDuplicateKeyError(error)) {
      return errorResponse("EMAIL_ALREADY_REGISTERED", "An account with this email already exists. Try logging in instead.", 409);
    }

    console.error("Registration failed:", getSafeErrorMessage(error));

    return errorResponse("REGISTRATION_UNAVAILABLE", "Registration is temporarily unavailable. Please try again.", 503);
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function getSafeErrorMessage(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : "Unknown registration error";
}
import { ZodError } from "zod";
