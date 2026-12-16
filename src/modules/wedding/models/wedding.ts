import { model, models, Schema, type Document, type Model, type Types } from "mongoose";

export interface WeddingDocument extends Document {
  name: string;
  weddingDate: Date;
  timezone: string;
  location?: string;
  createdByUserId: Types.ObjectId;
  // Legacy fields are read-only compatibility for existing workspaces.
  primaryDate?: Date;
  brideName?: string;
  groomName?: string;
  description?: string;
}

const weddingSchema = new Schema<WeddingDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    weddingDate: { type: Date, required: true },
    timezone: { type: String, required: true, default: "Asia/Kolkata", trim: true, maxlength: 80 },
    location: { type: String, trim: true, maxlength: 240 },
    createdByUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    primaryDate: { type: Date, select: false },
    brideName: { type: String, select: false },
    groomName: { type: String, select: false },
    description: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
);

export const WeddingModel = (models.Wedding as Model<WeddingDocument> | undefined) ?? model<WeddingDocument>("Wedding", weddingSchema);
