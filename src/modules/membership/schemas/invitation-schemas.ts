import { z } from "zod";

export const createInvitationSchema = z.object({
  email: z.string().trim().email().max(320),
  role: z.enum(["admin", "manager"]),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
