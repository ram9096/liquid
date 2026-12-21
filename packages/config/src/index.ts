import { z } from "zod";

const configSchema = z.object({
  SERVICE_NAME: z.string().min(1, "SERVICE_NAME is required"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535),

  NODE_ENV: z.enum([
    "development",
    "production",
    "test"
  ]),

  DATABASE_URL: z.string().url(),

  RABBITMQ_URL: z.string().min(1),

  REDIS_URL: z.string().min(1),

  LOG_LEVEL: z.enum([
    "fatal",
    "error",
    "warn",
    "info",
    "debug",
    "trace",
    "silent"
  ])
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(): Config {
  const result = configSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.issues
      .map(issue => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(
      `Invalid environment configuration:\n${errors}`
    );
  }

  return result.data;
}