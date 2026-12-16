import { errorResponse, successResponse } from "@/lib/api/response";
import { getPublicMembershipInvitation, MembershipServiceError } from "@/modules/membership/services/membership-service";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    return successResponse(await getPublicMembershipInvitation(token));
  } catch (error) {
    if (error instanceof MembershipServiceError) return errorResponse(error.code, error.message, 404);
    return errorResponse("INVITATION_UNAVAILABLE", "Invitation information is temporarily unavailable.", 503);
  }
}
