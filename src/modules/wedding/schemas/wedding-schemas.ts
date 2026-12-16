import { z } from "zod";

export const createWeddingSchema = z.object({
  name: z.string().trim().min(2).max(160),
  weddingDate: z.string().date(),
  location: z.string().trim().min(2).max(240),
  timezone: z.string().trim().min(1).max(80).default("Asia/Kolkata"),
});

export type CreateWeddingInput = z.infer<typeof createWeddingSchema>;

export const updateWeddingSchema = createWeddingSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one wedding field to update.",
);

export type UpdateWeddingInput = z.infer<typeof updateWeddingSchema>;
