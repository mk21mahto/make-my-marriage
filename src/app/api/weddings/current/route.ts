import { getCurrentUser } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";
import { getCurrentWedding } from "@/modules/wedding/services/wedding-service";
import { updateCurrentWedding, WeddingServiceError } from "@/modules/wedding/services/wedding-service";
import { updateWeddingSchema } from "@/modules/wedding/schemas/wedding-schemas";
import { ZodError } from "zod";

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

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return errorResponse("UNAUTHENTICATED", "Authentication is required.", 401);

    const wedding = await updateCurrentWedding(user.id, updateWeddingSchema.parse(await request.json()));
    return successResponse(wedding);
  } catch (error) {
    if (error instanceof WeddingServiceError) {
      return errorResponse(error.code, error.message, error.code === "WEDDING_ACCESS_DENIED" ? 403 : 404);
    }
    if (error instanceof ZodError) {
      return errorResponse("INVALID_REQUEST", error.issues[0]?.message ?? "Please check the wedding details.", 400);
    }
    return errorResponse("WEDDING_UNAVAILABLE", "Wedding information is temporarily unavailable.", 503);
  }
}
