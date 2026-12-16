import { getCurrentUser } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";
import { ZodError } from "zod";
import { createWeddingSchema } from "@/modules/wedding/schemas/wedding-schemas";
import { createWedding, WeddingServiceError } from "@/modules/wedding/services/wedding-service";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("UNAUTHENTICATED", "Authentication is required.", 401);
    }

    const wedding = await createWedding(user.id, createWeddingSchema.parse(await request.json()));
    return successResponse(wedding, { status: 201 });
  } catch (error) {
    if (error instanceof WeddingServiceError) {
      return errorResponse(error.code, error.message, 409);
    }

    if (error instanceof ZodError) {
      return errorResponse("INVALID_REQUEST", error.issues[0]?.message ?? "Please check the submitted wedding details.", 400);
    }

    return errorResponse("WEDDING_UNAVAILABLE", "Wedding workspace creation is temporarily unavailable. Please try again.", 503);
  }
}

