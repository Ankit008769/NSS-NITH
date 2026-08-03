import "dotenv/config";

import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { containerUrl, pg, usingDocker } from "./pg-tools";

/**
 * The restore drill.
 *
 * A backup nobody has restored is a hypothesis, not a backup. This restores the
 * most recent dump into a **scratch database**, counts what came back, and
 * compares it against the live database. It never touches the live one.
 *
 * Run it after any change to the schema or the backup script, and at least once
 * a term. The plan requires this to have been *performed*, not merely written.
 */

const SCRATCH_DB = "nss_restore_drill";

/** Swaps the database name in a Postgres URL, keeping credentials and options. */
function withDatabase(url: string, name: string): string {
  const parsed = new URL(url);
  parsed.pathname = `/${name}`;
  return parsed.toString();
}

function adminUrl(url: string): string {
  // `postgres` always exists and is never the drill target, so it is safe to
  // connect there in order to drop and recreate the scratch database.
  return withDatabase(url, "postgres");
}

type Counts = Record<string, number>;

async function countAll(url: string): Promise<Counts> {
  const client = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const [notices, events, people, wings, albums, albumItems, documents, pages, media, users, settings, faqs] =
      await Promise.all([
        client.notice.count(),
        client.event.count(),
        client.person.count(),
        client.wing.count(),
        client.album.count(),
        client.albumItem.count(),
        client.document.count(),
        client.page.count(),
        client.media.count(),
        client.user.count(),
        client.siteSetting.count(),
        client.faq.count(),
      ]);
    return {
      notices, events, people, wings, albums, albumItems,
      documents, pages, media, users, settings, faqs,
    };
  } finally {
    await client.$disconnect();
  }
}

async function main(): Promise<void> {
  const liveUrl = process.env["DATABASE_URL"];
  if (!liveUrl) throw new Error("DATABASE_URL is not set.");

  // Refuse to drill against anything that is not obviously local. Dropping a
  // database is not something to get wrong because of a stray env var.
  const host = new URL(liveUrl).hostname;
  if (!["localhost", "127.0.0.1", "::1"].includes(host)) {
    throw new Error(
      `Refusing to run the drill against host "${host}". ` +
        "This creates and drops a scratch database; run it locally.",
    );
  }

  const backupRoot = join(process.cwd(), "var", "backups");
  const entries = (await readdir(backupRoot)).sort();
  const latest = entries.at(-1);
  if (!latest) throw new Error("No backups found. Run `pnpm db:backup` first.");

  const dump = join(backupRoot, latest, "database.dump");
  console.log(`Drilling backup: ${latest}\n`);

  console.log("Live database contents:");
  const live = await countAll(liveUrl);
  for (const [k, v] of Object.entries(live)) console.log(`  ${k.padEnd(12)} ${v}`);

  console.log(`\nRecreating scratch database "${SCRATCH_DB}"…`);
  const inDocker = await usingDocker();
  const forTools = (u: string) => (inDocker ? containerUrl(u) : u);
  const admin = forTools(adminUrl(liveUrl));
  await pg("psql", ["$DBURL", "-c", `DROP DATABASE IF EXISTS "${SCRATCH_DB}"`], admin);
  await pg("psql", ["$DBURL", "-c", `CREATE DATABASE "${SCRATCH_DB}"`], admin);

  console.log("Restoring…");
  const scratchUrl = withDatabase(liveUrl, SCRATCH_DB);
  try {
    // The dump is streamed in on stdin so the file can stay on the host.
    await pg(
      "pg_restore",
      ["--dbname", "$DBURL", "--no-owner", "--no-privileges"],
      forTools(scratchUrl),
      `< '${dump}'`,
    );
  } catch (error) {
    // pg_restore exits non-zero on benign warnings (missing roles, extensions
    // that already exist). The row counts below are the real verdict.
    console.warn("pg_restore reported warnings; verifying by row count anyway.");
    if (process.env["DEBUG"]) console.warn(error);
  }

  console.log("\nRestored database contents:");
  const restored = await countAll(scratchUrl);
  for (const [k, v] of Object.entries(restored)) console.log(`  ${k.padEnd(12)} ${v}`);

  const mismatches = Object.entries(live).filter(([k, v]) => restored[k] !== v);

  console.log("\n" + "-".repeat(52));
  if (mismatches.length === 0) {
    console.log("DRILL PASSED — every table matches the live database.");
  } else {
    console.log("DRILL FAILED — these tables do not match:");
    for (const [k, v] of mismatches) {
      console.log(`  ${k}: live ${v}, restored ${restored[k]}`);
    }
  }

  console.log(`\nCleaning up scratch database…`);
  await pg("psql", ["$DBURL", "-c", `DROP DATABASE IF EXISTS "${SCRATCH_DB}"`], admin);

  if (mismatches.length > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
