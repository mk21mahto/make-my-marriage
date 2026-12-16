import { getCurrentUser } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("UNAUTHENTICATED", "Authentication is required.", 401);
    }

    return successResponse(user);
  } catch {
    return errorResponse("AUTHENTICATION_UNAVAILABLE", "Authentication is temporarily unavailable.", 503);
  }
}
