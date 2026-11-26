import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),

  MONGODB_URI: z.string().default(""),
  MONGODB_DB_NAME: z.string().default("anan_portfolio"),

  AUTH_SECRET: z
    .string()
    .min(16)
    .default("dev-only-auth-secret-replace-before-production-32chars"),
  ADMIN_EMAIL: z.string().email().optional().or(z.literal("")),
  ADMIN_INITIAL_PASSWORD: z.string().optional(),

  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_PUBLIC_BUCKET: z.string().optional(),
  R2_PRIVATE_BUCKET: z.string().optional(),
  R2_PUBLIC_URL: z.string().optional(),

  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("no-reply@afnanalam.dev"),
  ADMIN_NOTIFICATION_EMAIL: z.string().default("admin@afnanalam.dev"),

  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_REFRESH_TOKEN: z.string().optional(),
  GOOGLE_CALENDAR_ID: z.string().default("primary"),

  CRON_SECRET: z.string().optional(),
  BUSINESS_TIMEZONE: z.string().default("Asia/Dhaka"),
  DEFAULT_CURRENCY: z.string().default("BDT"),
});

const parsed = envSchema.safeParse(process.env);
export const env = parsed.success ? parsed.data : envSchema.parse({});

export const isMongoConfigured = Boolean(env.MONGODB_URI && env.MONGODB_URI.trim().length > 0);
export const isR2Configured = Boolean(
  env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_PUBLIC_BUCKET
);
export const isGoogleCalendarConfigured = Boolean(
  env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REFRESH_TOKEN
);
