import { z } from "zod";

/**
 * Environment is validated at module load. A missing or malformed value fails the
 * process at boot instead of surfacing as a confusing runtime error later.
 * Project rule: validate input at system boundaries — env is one.
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3020"),

  /**
   * Empty until Phase 3. When absent the repository layer serves
   * content/fallback/*.json — see docs/03-CONTENT-MODEL-AND-ADMIN.md §5.
   */
  DATABASE_URL: z.string().optional().default(""),

  AUTH_SECRET: z.string().optional().default(""),

  MEDIA_DRIVER: z.enum(["local", "blob", "s3"]).default("local"),
  BLOB_READ_WRITE_TOKEN: z.string().optional().default(""),

  TURNSTILE_SITE_KEY: z.string().optional().default(""),
  TURNSTILE_SECRET_KEY: z.string().optional().default(""),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "Invalid environment variables:\n",
    z.treeifyError(parsed.error),
  );
  throw new Error("Invalid environment. See .env.example.");
}

export const env = parsed.data;

/** True once a database is configured; gates the admin panel and live content. */
export const hasDatabase = env.DATABASE_URL.length > 0;
