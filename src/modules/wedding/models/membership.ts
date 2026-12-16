import { model, models, Schema, type Document, type Model, type Types } from "mongoose";

export interface MembershipDocument extends Document {
  userId: Types.ObjectId;
  weddingId: Types.ObjectId;
  role: "admin" | "manager";
}

const membershipSchema = new Schema<MembershipDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    weddingId: { type: Schema.Types.ObjectId, ref: "Wedding", required: true, index: true },
    role: { type: String, enum: ["admin", "manager"], required: true },
  },
  { timestamps: true },
);

membershipSchema.index({ userId: 1 }, { unique: true });
membershipSchema.index({ weddingId: 1, userId: 1 }, { unique: true });

export const MembershipModel = (models.WeddingMembership as Model<MembershipDocument> | undefined) ?? model<MembershipDocument>("WeddingMembership", membershipSchema);
