import "dotenv/config";

import { execFile } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

import { containerUrl, pg, usingDocker } from "./pg-tools";

const run = promisify(execFile);

/**
 * Backs up everything that cannot be rebuilt from the repository.
 *
 * Two things, and they must be taken together: the Postgres database, and the
 * uploaded media under `var/uploads`. A database dump on its own restores a site
 * whose every photograph and PDF 404s, which is not a restore.
 *
 * `pg_dump --format=custom` rather than plain SQL: it is compressed, and
 * `pg_restore` can then run in parallel and be selective, which matters when the
 * NSS office is waiting.
 *
 * Run the restore side with `pnpm db:restore <dir>`. Do not treat a backup you
 * have never restored as a backup — see scripts/restore-drill.ts.
 */

const BACKUP_ROOT = join(process.cwd(), "var", "backups");

function timestamp(): string {
  // Sorts chronologically as a plain string, and is filesystem-safe.
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

async function main(): Promise<void> {
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("DATABASE_URL is not set — nothing to back up.");

  const dir = join(BACKUP_ROOT, timestamp());
  await mkdir(dir, { recursive: true });

  const dumpPath = join(dir, "database.dump");
  console.log("Dumping database…");
  // Written to stdout and redirected on the host, so the dump lands here even
  // when pg_dump is running inside the database container.
  const dumpUrl = (await usingDocker()) ? containerUrl(url) : url;
  await pg(
    "pg_dump",
    ["$DBURL", "--format=custom", "--no-owner", "--no-privileges"],
    dumpUrl,
    `> '${dumpPath}'`,
  );
  const dumpSize = (await stat(dumpPath)).size;

  // Uploads live outside `public/` (see lib/media/storage.ts), so they are a
  // separate tree and easy to miss.
  const uploads = join(process.cwd(), "var", "uploads");
  const mediaPath = join(dir, "media.tar.gz");
  let mediaSize = 0;

  try {
    await stat(uploads);
    console.log("Archiving uploaded media…");
    await run("tar", ["-czf", mediaPath, "-C", join(process.cwd(), "var"), "uploads"]);
    mediaSize = (await stat(mediaPath)).size;
  } catch {
    console.log("No uploads directory yet — skipping media archive.");
  }

  const mb = (n: number) => `${(n / 1024 / 1024).toFixed(2)} MB`;
  console.log(`\nBackup written to ${dir}`);
  console.log(`  database.dump  ${mb(dumpSize)}`);
  if (mediaSize) console.log(`  media.tar.gz   ${mb(mediaSize)}`);
  console.log(
    "\nThis has NOT been verified. Run `pnpm db:restore:drill` to prove it restores.",
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
