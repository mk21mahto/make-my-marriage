import { getCurrentUser } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";
import { getCurrentWedding } from "@/modules/wedding/services/wedding-service";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return errorResponse("UNAUTHENTICATED", "Authentication is required.", 401);

    const wedding = await getCurrentWedding(user.id);
    return wedding ? successResponse(wedding) : errorResponse("WEDDING_NOT_FOUND", "No wedding workspace exists yet.", 404);
  } catch {
    return errorResponse("WEDDING_UNAVAILABLE", "Wedding information is temporarily unavailable.", 503);
  }
}
