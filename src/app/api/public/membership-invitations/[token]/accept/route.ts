import { getCurrentUser } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/response";
import { acceptMembershipInvitation, MembershipServiceError } from "@/modules/membership/services/membership-service";

export async function POST(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errorResponse("UNAUTHENTICATED", "Please log in before accepting this invitation.", 401);
    const { token } = await params;
    return successResponse(await acceptMembershipInvitation(user.id, token, user.email));
  } catch (error) {
    if (error instanceof MembershipServiceError) {
      const status = error.code === "INVITATION_EMAIL_MISMATCH" || error.code === "ALREADY_IN_WEDDING" ? 409 : 404;
      return errorResponse(error.code, error.message, status);
    }
    return errorResponse("INVITATION_UNAVAILABLE", "The invitation could not be accepted right now.", 503);
  }
}
