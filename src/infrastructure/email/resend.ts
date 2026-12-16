import { Resend } from "resend";
import { serverEnv } from "@/lib/env";

export class EmailConfigurationError extends Error {}

type MembershipInvitationEmail = {
  to: string;
  weddingName: string;
  role: "admin" | "manager";
  invitationUrl: string;
  expiresAt: string;
};

export async function sendMembershipInvitationEmail(input: MembershipInvitationEmail) {
  if (!serverEnv.RESEND_API_KEY || !serverEnv.RESEND_FROM_EMAIL) {
    throw new EmailConfigurationError("Resend email configuration is incomplete.");
  }

  const resend = new Resend(serverEnv.RESEND_API_KEY);
  const roleLabel = input.role === "admin" ? "Admin" : "Manager";
  const weddingName = escapeHtml(input.weddingName);
  const invitationUrl = escapeHtml(input.invitationUrl);
  const expiresAt = escapeHtml(new Date(input.expiresAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }));

  const { error } = await resend.emails.send({
    from: serverEnv.RESEND_FROM_EMAIL,
    to: input.to,
    subject: `You’ve been invited to help plan ${input.weddingName}`,
    text: `You’ve been invited as a ${roleLabel} to ${input.weddingName}. Join the workspace: ${input.invitationUrl}. This invitation expires on ${expiresAt}.`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #261d1a; line-height: 1.6; max-width: 560px;">
        <p style="color: #a1847f; font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;">Make My Marriage</p>
        <h1 style="color: #54192d; font-size: 30px; margin-bottom: 8px;">You’re invited to join a wedding workspace</h1>
        <p>You’ve been invited as a <strong>${roleLabel}</strong> to help plan <strong>${weddingName}</strong>.</p>
        <p><a href="${invitationUrl}" style="background: #702f43; border-radius: 8px; color: white; display: inline-block; font-weight: 700; padding: 12px 18px; text-decoration: none;">Accept invitation</a></p>
        <p style="color: #716560; font-size: 14px;">This invitation expires on ${expiresAt}.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error("Resend could not deliver the invitation email.");
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character);
}
