import { clearSession } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";

export async function POST() {
  try {
    await clearSession();
    return successResponse({ message: "Logged out successfully." });
  } catch {
    return errorResponse("LOGOUT_FAILED", "Unable to log out right now.", 500);
  }
}
