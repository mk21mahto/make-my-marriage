import { getMongooseConnection } from "@/infrastructure/database/mongoose";
import { MembershipModel } from "@/modules/wedding/models/membership";
import { WeddingModel } from "@/modules/wedding/models/wedding";
import type { CreateWeddingInput } from "@/modules/wedding/schemas/wedding-schemas";

export class WeddingServiceError extends Error {
  constructor(
    public readonly code: "WEDDING_ALREADY_EXISTS" | "WEDDING_NOT_FOUND",
    message: string,
  ) {
    super(message);
  }
}

export async function createWedding(userId: string, input: CreateWeddingInput) {
  const mongoose = await getMongooseConnection();
  const existingMembership = await MembershipModel.exists({ userId });

  if (existingMembership) {
    throw new WeddingServiceError("WEDDING_ALREADY_EXISTS", "This user already belongs to a wedding.");
  }

  const session = await mongoose.startSession();
  try {
    let result: ReturnType<typeof serializeWedding>;
    await session.withTransaction(async () => {
      const [wedding] = await WeddingModel.create([{
        name: input.name,
        weddingDate: new Date(`${input.weddingDate}T00:00:00.000Z`),
        timezone: input.timezone,
        location: input.location,
        createdByUserId: userId,
      }], { session });

      await MembershipModel.create([{ userId, weddingId: wedding._id, role: "admin" }], { session });
      result = serializeWedding(wedding, "admin");
    });

    return result!;
  } finally {
    await session.endSession();
  }
}

export async function getCurrentWedding(userId: string) {
  await getMongooseConnection();
  const membership = await MembershipModel.findOne({ userId }).lean();
  if (!membership) {
    return null;
  }

  const wedding = await WeddingModel.findById(membership.weddingId).select("+primaryDate +brideName +groomName").lean();
  return wedding ? serializeWedding(wedding, membership.role) : null;
}

function serializeWedding(wedding: { _id: { toString(): string }; name: string; weddingDate?: Date; primaryDate?: Date; timezone?: string; location?: string }, role: "admin" | "manager") {
  return {
    id: wedding._id.toString(),
    name: wedding.name,
    weddingDate: (wedding.weddingDate ?? wedding.primaryDate)?.toISOString().slice(0, 10),
    timezone: wedding.timezone ?? "Asia/Kolkata",
    location: wedding.location ?? null,
    role,
  };
}
