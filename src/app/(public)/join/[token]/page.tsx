import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { getPublicMembershipInvitation, MembershipServiceError } from "@/modules/membership/services/membership-service";
import { AcceptInvitationForm } from "@/components/membership/accept-invitation-form";
import { LogoutButton } from "@/components/auth/auth-forms";

export const dynamic = "force-dynamic";

export default async function JoinInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let invitation;
  try {
    invitation = await getPublicMembershipInvitation(token);
  } catch (error) {
    const message = error instanceof MembershipServiceError ? error.message : "This invitation is temporarily unavailable.";
    return <InvitationShell><h1 className="font-serif text-3xl text-[#54192d]">Invitation unavailable</h1><p className="mt-3 text-sm text-[#716560]">{message}</p></InvitationShell>;
  }

  const user = await getCurrentUser();
  const isInvitedUser = user?.email.toLowerCase() === invitation.email.toLowerCase();
  return (
    <InvitationShell>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#a1847f]">Make My Marriage</p>
      <h1 className="mt-4 font-serif text-3xl text-[#54192d]">Join {invitation.weddingName}</h1>
      <p className="mt-3 text-sm leading-6 text-[#716560]">You have been invited as a {invitation.role === "admin" ? "Admin" : "Manager"}. This invitation was sent to {invitation.email}.</p>
      {!user ? <div className="mt-8 rounded-xl bg-[#f8f3ef] p-4 text-sm text-[#716560]">New here? <Link className="font-semibold text-[#702f43] underline" href={`/register?invite=${encodeURIComponent(token)}`}>Create an account</Link>. Already registered? <Link className="font-semibold text-[#702f43] underline" href={`/login?invite=${encodeURIComponent(token)}`}>Log in</Link> with the invited email address.</div> : isInvitedUser ? <div className="mt-8"><AcceptInvitationForm token={token} /></div> : <div className="mt-8 rounded-xl bg-[#fbe9e7] p-4 text-sm text-[#9c2f2f]"><p>This invitation was sent to {invitation.email}, but you are signed in as {user.email}.</p><p className="mt-2">Log out, then continue with the invited account.</p><div className="mt-4"><LogoutButton redirectTo={`/login?invite=${encodeURIComponent(token)}`} /></div></div>}
    </InvitationShell>
  );
}

function InvitationShell({ children }: { children: React.ReactNode }) {
  return <main className="flex min-h-screen items-center justify-center bg-[#fcf9f6] px-5 py-12"><section className="w-full max-w-lg rounded-3xl border border-[#e7ded9] bg-white p-8 shadow-[0_14px_40px_rgba(84,25,45,0.08)] sm:p-10">{children}</section></main>;
}
