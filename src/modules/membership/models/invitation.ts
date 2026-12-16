import { model, models, Schema, type Document, type Model, type Types } from "mongoose";

export type InvitationStatus = "pending" | "accepted" | "revoked";

export interface MembershipInvitationDocument extends Document {
  weddingId: Types.ObjectId;
  invitedEmail: string;
  role: "admin" | "manager";
  tokenHash: string;
  expiresAt: Date;
  status: InvitationStatus;
  createdByUserId: Types.ObjectId;
  acceptedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new Schema<MembershipInvitationDocument>(
  {
    weddingId: { type: Schema.Types.ObjectId, ref: "Wedding", required: true, index: true },
    invitedEmail: { type: String, required: true, lowercase: true, trim: true, maxlength: 320 },
    role: { type: String, enum: ["admin", "manager"], required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: ["pending", "accepted", "revoked"], required: true, default: "pending" },
    createdByUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    acceptedAt: { type: Date },
  },
  { timestamps: true },
);

invitationSchema.index({ weddingId: 1, invitedEmail: 1, status: 1 });
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, partialFilterExpression: { status: "pending" } });

export const MembershipInvitationModel = (models.MembershipInvitation as Model<MembershipInvitationDocument> | undefined)
  ?? model<MembershipInvitationDocument>("MembershipInvitation", invitationSchema);
