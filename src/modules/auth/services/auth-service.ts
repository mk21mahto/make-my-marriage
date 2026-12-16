import argon2 from "argon2";
import { getMongooseConnection } from "@/infrastructure/database/mongoose";
import { serverEnv } from "@/lib/env";
import { UserModel } from "@/modules/auth/models/user";
import type { LoginInput, RegisterInput } from "@/modules/auth/schemas/auth-schemas";
import { createSession } from "@/lib/auth/session";

export class AuthServiceError extends Error {
  constructor(
    public readonly code: "EMAIL_ALREADY_REGISTERED" | "INVALID_CREDENTIALS" | "AUTH_CONFIGURATION_MISSING",
    message: string,
  ) {
    super(message);
  }
}

export async function registerUser(input: RegisterInput) {
  assertAuthConfiguration();
  await getMongooseConnection();
  const email = input.email.toLowerCase();
  const existingUser = await UserModel.exists({ $or: [{ email }, { emailId: email }] });

  if (existingUser) {
    throw new AuthServiceError("EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
  }

  const passwordHash = await argon2.hash(input.password);
  // emailId keeps new records compatible with the legacy unique index already
  // present in the shared MongoDB database.
  const user = await UserModel.create({ name: input.name, email, emailId: email, passwordHash });
  const session = await createSession(user._id.toString());

  return { user: { id: user._id.toString(), name: user.name, email: user.email }, session };
}

export async function loginUser(input: LoginInput) {
  assertAuthConfiguration();
  await getMongooseConnection();
  const user = await UserModel.findOne({ $or: [{ email: input.email.toLowerCase() }, { emailId: input.email.toLowerCase() }] })
    .select("+password +firstName +lastName email emailId name passwordHash");

  const storedPasswordHash = user?.passwordHash ?? user?.password;
  let passwordMatches = false;
  if (storedPasswordHash) {
    try {
      passwordMatches = await argon2.verify(storedPasswordHash, input.password);
    } catch {
      passwordMatches = false;
    }
  }

  if (!user || !passwordMatches) {
    throw new AuthServiceError("INVALID_CREDENTIALS", "Invalid email or password.");
  }

  const session = await createSession(user._id.toString());
  return {
    user: {
      id: user._id.toString(),
      name: user.name ?? [user.firstName, user.lastName].filter(Boolean).join(" "),
      email: user.email ?? user.emailId ?? input.email.toLowerCase(),
    },
    session,
  };
}

function assertAuthConfiguration() {
  if (!serverEnv.AUTH_SECRET) {
    const message = process.env.NODE_ENV === "development"
      ? "Authentication is not configured. Add AUTH_SECRET to .env.local and restart the server."
      : "Authentication is temporarily unavailable.";
    throw new AuthServiceError("AUTH_CONFIGURATION_MISSING", message);
  }
}
