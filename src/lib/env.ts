import { z } from "zod";

const serverEnvSchema = z.object({
  MONGODB_URI: z.string().optional(),
  AUTH_SECRET: z.string().optional(),
  APP_URL: z.string().url().default("http://localhost:3000"),
  CRON_SECRET: z.string().optional(),
});

export const serverEnv = serverEnvSchema.parse({
  MONGODB_URI: process.env.MONGODB_URI,
  AUTH_SECRET: process.env.AUTH_SECRET,
  APP_URL: process.env.APP_URL,
  CRON_SECRET: process.env.CRON_SECRET,
});
