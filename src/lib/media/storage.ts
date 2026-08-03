import "server-only";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join, normalize } from "node:path";

import { env } from "@/lib/env";

/**
 * Media storage driver.
 *
 * The hosting decision is still open (Vercel + Blob vs an institute-hosted VM —
 * see docs/00-PLAN.md), and it is the only thing that changes here. Everything
 * above this interface is written against `MediaStorage`, so switching driver is
 * one implementation, not a refactor.
 *
 * Files are written *outside* `public/` and served through an authenticated
 * route handler. Writing into `public/` at runtime works by accident on a
 * long-lived VM and not at all on a serverless host, and it would make every
 * upload world-readable the instant it lands.
 */
export type StoredFile = { key: string; bytes: number };

export interface MediaStorage {
  put(key: string, data: Buffer, contentType: string): Promise<StoredFile>;
  delete(key: string): Promise<void>;
  read(key: string): Promise<Buffer>;
}

const ROOT = join(process.cwd(), "var", "uploads");

/**
 * Rejects anything that could escape the upload root. Keys are generated
 * server-side, but this is the last line before a filesystem write and a path
 * traversal here would be a file-write primitive.
 */
function safePath(key: string): string {
  const cleaned = normalize(key).replace(/^(\.\.[/\\])+/, "");
  if (cleaned.includes("..") || cleaned.startsWith("/") || cleaned.includes("\0")) {
    throw new Error("Invalid storage key.");
  }
  const full = join(ROOT, cleaned);
  if (!full.startsWith(ROOT)) throw new Error("Invalid storage key.");
  return full;
}

const localDriver: MediaStorage = {
  async put(key, data) {
    const full = safePath(key);
    await mkdir(join(full, ".."), { recursive: true });
    await writeFile(full, data);
    return { key, bytes: data.byteLength };
  },
  async delete(key) {
    await unlink(safePath(key)).catch(() => {});
  },
  async read(key) {
    const { readFile } = await import("node:fs/promises");
    return readFile(safePath(key));
  },
};

export function getStorage(): MediaStorage {
  switch (env.MEDIA_DRIVER) {
    case "local":
      return localDriver;
    default:
      // Fail loudly rather than silently writing to the wrong place.
      throw new Error(
        `MEDIA_DRIVER "${env.MEDIA_DRIVER}" is not implemented yet. ` +
          "Only 'local' exists until the hosting decision is made — see docs/00-PLAN.md.",
      );
  }
}

export { ROOT as UPLOAD_ROOT };
