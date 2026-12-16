import { getCurrentUser } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";
import { MembershipServiceError, revokeMembershipInvitation } from "@/modules/membership/services/membership-service";

export async function DELETE(_request: Request, { params }: { params: Promise<{ invitationId: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errorResponse("UNAUTHENTICATED", "Authentication is required.", 401);

    const { invitationId } = await params;
    return successResponse(await revokeMembershipInvitation(user.id, invitationId));
  } catch (error) {
    if (error instanceof MembershipServiceError) {
      return errorResponse(error.code, error.message, error.code === "ADMIN_REQUIRED" ? 403 : 404);
    }
    return errorResponse("INVITATION_UNAVAILABLE", "The invitation could not be deleted right now.", 503);
  }
}
