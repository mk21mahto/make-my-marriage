import { model, models, Schema, type Document, type Model } from "mongoose";

export interface UserDocument extends Document {
  name?: string;
  email?: string;
  /** Legacy field retained because the existing database has a unique emailId index. */
  emailId?: string;
  passwordHash?: string;
  /** Legacy password-hash field; never expose or write this field. */
  password?: string;
  firstName?: string;
  lastName?: string;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, trim: true, maxlength: 120 },
    email: { type: String, unique: true, lowercase: true, trim: true, maxlength: 320 },
    emailId: { type: String, lowercase: true, trim: true, maxlength: 320 },
    passwordHash: { type: String },
    password: { type: String, select: false },
    firstName: { type: String, select: false },
    lastName: { type: String, select: false },
  },
  { timestamps: true },
);

export const UserModel = (models.User as Model<UserDocument> | undefined) ?? model<UserDocument>("User", userSchema);
