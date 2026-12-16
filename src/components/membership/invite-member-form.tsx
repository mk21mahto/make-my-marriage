"use client";

import { useState } from "react";

type Invitation = {
  invitationId: string;
  email: string;
  role: "manager" | "admin";
  status: "pending" | "accepted" | "revoked";
  sentAt: string;
  expiresAt: string;
  acceptedAt: string | null;
};

function formatInvitationDate(value: string) {
  return value.slice(0, 10);
}

export function InviteMemberForm({ invitations: initialInvitations }: { invitations: Invitation[] }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"manager" | "admin">("manager");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [invitationSent, setInvitationSent] = useState(false);
  const [invitations, setInvitations] = useState(initialInvitations);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setInvitationSent(false);
    const response = await fetch("/api/members/invitations", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, role }) });
    const result = (await response.json()) as { success: boolean; data?: { invitationId: string; email: string; role: "manager" | "admin"; expiresAt: string; status: "pending" }; error?: { message: string } };
    setIsSubmitting(false);
    if (!response.ok || !result.success || !result.data) {
      setError(result.error?.message ?? "Unable to send the invitation.");
      return;
    }
    setInvitationSent(true);
    setInvitations((current) => [{ invitationId: result.data!.invitationId, email: result.data!.email, role: result.data!.role, status: result.data!.status, sentAt: new Date().toISOString(), expiresAt: result.data!.expiresAt, acceptedAt: null }, ...current]);
  }

  async function deleteInvitation(invitationId: string) {
    const response = await fetch(`/api/members/invitations/${invitationId}`, { method: "DELETE", credentials: "include" });
    if (!response.ok) {
      setError("Unable to delete this invitation.");
      return;
    }
    setInvitations((current) => current.map((invitation) => invitation.invitationId === invitationId ? { ...invitation, status: "revoked" } : invitation));
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <label className="block text-sm font-semibold text-[#514641]">Member email<input className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="family.member@example.com" /></label>
      <label className="block text-sm font-semibold text-[#514641]">Workspace role<select className="mt-2 w-full rounded-xl border border-[#d9c7c1] bg-white px-4 py-3 font-normal outline-none ring-[#702f43] focus:ring-2" value={role} onChange={(event) => setRole(event.target.value as "manager" | "admin")}><option value="manager">Manager — can help plan the wedding</option><option value="admin">Admin — can manage members and workspace settings</option></select></label>
      {error && <p className="rounded-xl bg-[#fbe9e7] px-4 py-3 text-sm text-[#9c2f2f]">{error}</p>}
      {invitationSent && <p className="rounded-xl bg-[#e8f4eb] px-4 py-3 text-sm text-[#28613a]">Invitation email sent successfully. The secure link expires in 7 days.</p>}
      <div className="border-t border-[#eee7e2] pt-6">
        <h2 className="font-serif text-2xl text-[#54192d]">Invitation history</h2>
        <div className="mt-4 space-y-3">
          {invitations.length === 0 ? <p className="text-sm text-[#857873]">No invitations have been sent yet.</p> : invitations.map((invitation) => (
            <div className="flex flex-col gap-2 rounded-xl bg-[#fcf9f6] p-4 sm:flex-row sm:items-center sm:justify-between" key={invitation.invitationId}>
              <div><p className="text-sm font-semibold text-[#514641]">{invitation.email}</p><p className="mt-1 text-xs text-[#857873]">{invitation.role === "admin" ? "Admin" : "Manager"} · Sent {formatInvitationDate(invitation.sentAt)}</p></div>
              <div className="flex items-center gap-3"><span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${invitation.status === "accepted" ? "bg-[#e8f4eb] text-[#28613a]" : invitation.status === "revoked" ? "bg-[#fbe9e7] text-[#9c2f2f]" : "bg-[#f7e9d5] text-[#8a5a19]"}`}>{invitation.status === "pending" ? "Pending" : invitation.status === "accepted" ? "Accepted" : "Revoked"}</span>{invitation.status === "pending" && <button className="text-xs font-semibold text-[#9c2f2f] hover:underline" type="button" onClick={() => deleteInvitation(invitation.invitationId)}>Delete</button>}</div>
            </div>
          ))}
        </div>
      </div>
      <button className="rounded-xl bg-[#702f43] px-5 py-3 text-sm font-semibold text-white hover:bg-[#54192d] disabled:opacity-60" disabled={isSubmitting} type="submit">{isSubmitting ? "Sending invite…" : "Send invite"}</button>
    </form>
  );
}
