import { ZodError } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";
import { createInvitationSchema } from "@/modules/membership/schemas/invitation-schemas";
import { createMembershipInvitation, listMembershipInvitations, MembershipServiceError } from "@/modules/membership/services/membership-service";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return errorResponse("UNAUTHENTICATED", "Authentication is required.", 401);
    return successResponse(await listMembershipInvitations(user.id));
  } catch (error) {
    if (error instanceof MembershipServiceError) return errorResponse(error.code, error.message, error.code === "ADMIN_REQUIRED" ? 403 : 404);
    return errorResponse("INVITATIONS_UNAVAILABLE", "Invitations are temporarily unavailable.", 503);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return errorResponse("UNAUTHENTICATED", "Authentication is required.", 401);

    const invitation = await createMembershipInvitation(user.id, createInvitationSchema.parse(await request.json()), new URL(request.url).origin);
    return successResponse(invitation, { status: 201 });
  } catch (error) {
    if (error instanceof MembershipServiceError) {
      const status = error.code === "ADMIN_REQUIRED" ? 403 : error.code === "INVITATION_ALREADY_EXISTS" ? 409 : error.code === "WEDDING_NOT_FOUND" ? 404 : 503;
      return errorResponse(error.code, error.message, status);
    }
    if (error instanceof ZodError) {
      return errorResponse("INVALID_REQUEST", error.issues[0]?.message ?? "Please enter a valid invitation.", 400);
    }
    return errorResponse("INVITATION_UNAVAILABLE", "The invitation could not be created right now.", 503);
  }
}
