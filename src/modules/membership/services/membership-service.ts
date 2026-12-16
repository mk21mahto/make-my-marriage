import { randomBytes } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { hashSessionToken } from "@/lib/auth/session";
import { getMongooseConnection } from "@/infrastructure/database/mongoose";
import { MembershipInvitationModel } from "@/modules/membership/models/invitation";
import { MembershipModel } from "@/modules/wedding/models/membership";
import { WeddingModel } from "@/modules/wedding/models/wedding";
import { EmailConfigurationError, sendMembershipInvitationEmail } from "@/infrastructure/email/resend";
import type { CreateInvitationInput } from "@/modules/membership/schemas/invitation-schemas";

const INVITATION_DURATION_MS = 1000 * 60 * 60 * 24 * 7;

export class MembershipServiceError extends Error {
  constructor(
    public readonly code: "WEDDING_NOT_FOUND" | "ADMIN_REQUIRED" | "INVITATION_ALREADY_EXISTS" | "INVITATION_NOT_FOUND" | "INVITATION_EMAIL_MISMATCH" | "ALREADY_IN_WEDDING" | "EMAIL_CONFIGURATION_MISSING" | "EMAIL_DELIVERY_FAILED",
    message: string,
  ) {
    super(message);
  }
}

export async function createMembershipInvitation(userId: string, input: CreateInvitationInput, requestOrigin?: string) {
  await getMongooseConnection();
  const membership = await MembershipModel.findOne({ userId }).lean();
  if (!membership) throw new MembershipServiceError("WEDDING_NOT_FOUND", "No wedding workspace exists yet.");
  if (membership.role !== "admin") throw new MembershipServiceError("ADMIN_REQUIRED", "Only admins can invite members.");

  const email = input.email.toLowerCase();
  const existing = await MembershipInvitationModel.exists({ weddingId: membership.weddingId, invitedEmail: email, status: "pending", expiresAt: { $gt: new Date() } });
  if (existing) throw new MembershipServiceError("INVITATION_ALREADY_EXISTS", "A pending invitation already exists for this email.");

  const wedding = await WeddingModel.findById(membership.weddingId).select("name").lean();
  if (!wedding) throw new MembershipServiceError("WEDDING_NOT_FOUND", "No wedding workspace exists yet.");

  const rawToken = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITATION_DURATION_MS);
  const invitation = await MembershipInvitationModel.create({
    weddingId: membership.weddingId,
    invitedEmail: email,
    role: input.role,
    tokenHash: hashSessionToken(rawToken),
    expiresAt,
    status: "pending",
    createdByUserId: userId,
  });

  const applicationUrl = process.env.NODE_ENV === "development" && requestOrigin ? requestOrigin : serverEnv.APP_URL;
  const invitationUrl = `${applicationUrl}/join/${rawToken}`;
  try {
    await sendMembershipInvitationEmail({
      to: email,
      weddingName: wedding.name,
      role: input.role,
      invitationUrl,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    await MembershipInvitationModel.deleteOne({ _id: invitation._id });
    if (error instanceof EmailConfigurationError) {
      throw new MembershipServiceError("EMAIL_CONFIGURATION_MISSING", "Email delivery is not configured. Add the Resend settings and restart the server.");
    }
    throw new MembershipServiceError("EMAIL_DELIVERY_FAILED", "The invitation was not sent. Please try again.");
  }

  return {
    invitationId: invitation._id.toString(),
    email,
    role: input.role,
    weddingName: wedding.name,
    emailSent: true,
    status: "pending" as const,
    expiresAt: expiresAt.toISOString(),
  };
}

export async function getPublicMembershipInvitation(rawToken: string) {
  await getMongooseConnection();
  const invitation = await MembershipInvitationModel.findOne({ tokenHash: hashSessionToken(rawToken) }).lean();
  if (!invitation || invitation.status !== "pending" || invitation.expiresAt <= new Date()) {
    throw new MembershipServiceError("INVITATION_NOT_FOUND", "This invitation is invalid or has expired.");
  }
  const wedding = await WeddingModel.findById(invitation.weddingId).select("name").lean();
  if (!wedding) throw new MembershipServiceError("WEDDING_NOT_FOUND", "The wedding workspace no longer exists.");
  return { weddingName: wedding.name, email: invitation.invitedEmail, role: invitation.role, expiresAt: invitation.expiresAt.toISOString() };
}

export async function acceptMembershipInvitation(userId: string, rawToken: string, userEmail: string) {
  const mongoose = await getMongooseConnection();
  const invitation = await MembershipInvitationModel.findOne({ tokenHash: hashSessionToken(rawToken), status: "pending", expiresAt: { $gt: new Date() } }).lean();
  if (!invitation) throw new MembershipServiceError("INVITATION_NOT_FOUND", "This invitation is invalid or has expired.");
  if (invitation.invitedEmail !== userEmail.toLowerCase()) throw new MembershipServiceError("INVITATION_EMAIL_MISMATCH", "This invitation was sent to a different email address.");
  if (await MembershipModel.exists({ userId })) throw new MembershipServiceError("ALREADY_IN_WEDDING", "This account already belongs to a wedding workspace.");

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await MembershipModel.create([{ userId, weddingId: invitation.weddingId, role: invitation.role }], { session });
      await MembershipInvitationModel.updateOne({ _id: invitation._id, status: "pending" }, { status: "accepted", acceptedAt: new Date() }, { session });
    });
  } finally {
    await session.endSession();
  }
  return { weddingId: invitation.weddingId.toString(), role: invitation.role, message: "Invitation accepted successfully." };
}

export async function listMembershipInvitations(userId: string) {
  await getMongooseConnection();
  const membership = await MembershipModel.findOne({ userId }).lean();
  if (!membership) throw new MembershipServiceError("WEDDING_NOT_FOUND", "No wedding workspace exists yet.");
  if (membership.role !== "admin") throw new MembershipServiceError("ADMIN_REQUIRED", "Only admins can view member invitations.");

  const invitations = await MembershipInvitationModel.find({ weddingId: membership.weddingId }).sort({ createdAt: -1 }).lean();
  return invitations.map((invitation) => ({
    invitationId: invitation._id.toString(),
    email: invitation.invitedEmail,
    role: invitation.role,
    status: invitation.status,
    sentAt: invitation.createdAt.toISOString(),
    expiresAt: invitation.expiresAt.toISOString(),
    acceptedAt: invitation.acceptedAt?.toISOString() ?? null,
  }));
}

export async function revokeMembershipInvitation(userId: string, invitationId: string) {
  await getMongooseConnection();
  const membership = await MembershipModel.findOne({ userId }).lean();
  if (!membership) throw new MembershipServiceError("WEDDING_NOT_FOUND", "No wedding workspace exists yet.");
  if (membership.role !== "admin") throw new MembershipServiceError("ADMIN_REQUIRED", "Only admins can delete invitations.");

  const invitation = await MembershipInvitationModel.findOneAndUpdate(
    { _id: invitationId, weddingId: membership.weddingId, status: "pending" },
    { status: "revoked" },
    { new: true },
  ).lean();
  if (!invitation) throw new MembershipServiceError("INVITATION_NOT_FOUND", "Pending invitation not found.");

  return { invitationId: invitation._id.toString(), status: "revoked" as const };
}
