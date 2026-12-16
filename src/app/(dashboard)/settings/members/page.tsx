import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getCurrentWedding } from "@/modules/wedding/services/wedding-service";
import { InviteMemberForm } from "@/components/membership/invite-member-form";
import { listMembershipInvitations } from "@/modules/membership/services/membership-service";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const wedding = await getCurrentWedding(user.id);
  if (!wedding) redirect("/onboarding");

  return (
    <main className="min-h-screen bg-[#fcf9f6] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#a1847f]">Workspace settings</p>
        <h1 className="mt-3 font-serif text-4xl text-[#54192d]">Invite family members</h1>
        <p className="mt-3 text-sm leading-6 text-[#716560]">Create a secure invitation link to share manually with someone helping plan the wedding.</p>
        <section className="mt-8 rounded-3xl border border-[#e7ded9] bg-white p-6 shadow-[0_8px_24px_rgba(41,39,37,0.04)] sm:p-8">
          {wedding.role === "admin" ? <InviteMemberForm invitations={await listMembershipInvitations(user.id)} /> : <p className="rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm text-[#9c2f2f]">Only Admins can invite workspace members.</p>}
        </section>
        <a className="mt-6 inline-flex text-sm font-semibold text-[#702f43] hover:underline" href="/settings">← Back to settings</a>
      </div>
    </main>
  );
}
