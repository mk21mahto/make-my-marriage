import { model, models, Schema, type Document, type Model, type Types } from "mongoose";

export interface SessionDocument extends Document {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
}

const sessionSchema = new Schema<SessionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SessionModel = (models.Session as Model<SessionDocument> | undefined) ?? model<SessionDocument>("Session", sessionSchema);
