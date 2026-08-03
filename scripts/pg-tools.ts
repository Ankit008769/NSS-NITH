import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

/**
 * Runs the Postgres client tools wherever they happen to live.
 *
 * On a server they are on `PATH`. On a developer's machine the database is a
 * Docker container and the host usually has no `psql` at all — so the same
 * script has to be able to reach into the container. Detected once, then reused.
 *
 * Arguments are passed through `sh -c` so output can be redirected, but the
 * connection URL is handed over as an **environment variable** rather than
 * interpolated into the command string: it contains a password, and putting it
 * in a command line would leak it to `ps` and to the shell history.
 */

const CONTAINER = "nss-nith-postgres";

let mode: "path" | "docker" | null = null;

async function detect(): Promise<"path" | "docker"> {
  if (mode) return mode;

  try {
    await run("pg_dump", ["--version"]);
    mode = "path";
    return mode;
  } catch {
    // Not on PATH — fall through to Docker.
  }

  try {
    await run("docker", ["exec", CONTAINER, "pg_dump", "--version"]);
    mode = "docker";
    return mode;
  } catch {
    throw new Error(
      "Neither `pg_dump` on PATH nor the Docker container " +
        `"${CONTAINER}" is available. Install the Postgres client tools, or ` +
        "start the database with `docker compose up -d`.",
    );
  }
}

export type PgResult = { stdout: string; stderr: string };

/**
 * @param tool     pg_dump, pg_restore or psql
 * @param args     arguments; use `$DBURL` where the connection string belongs
 * @param url      the connection string, passed via the environment
 * @param redirect optional host-side shell redirection, e.g. `> file.dump`
 */
/**
 * Prisma accepts query parameters the Postgres tools do not — `schema` is the
 * one that bites, since `?schema=public` is in every URL this project generates
 * and `pg_dump` rejects it outright with "invalid URI query parameter".
 */
const PRISMA_ONLY_PARAMS = [
  "schema",
  "connection_limit",
  "pool_timeout",
  "pgbouncer",
  "connect_timeout",
  "socket_timeout",
  "sslaccept",
  "sslcert",
  "sslidentity",
  "sslpassword",
];

export function toolUrl(url: string): string {
  const parsed = new URL(url);
  for (const key of PRISMA_ONLY_PARAMS) parsed.searchParams.delete(key);
  return parsed.toString().replace(/\?$/, "");
}

export async function pg(
  tool: "pg_dump" | "pg_restore" | "psql",
  args: string[],
  url: string,
  redirect = "",
): Promise<PgResult> {
  const where = await detect();
  const cleaned = toolUrl(url);
  const quoted = args.map((a) => (a === "$DBURL" ? '"$DBURL"' : `'${a.replace(/'/g, "'\\''")}'`));

  const command =
    where === "path"
      ? `${tool} ${quoted.join(" ")} ${redirect}`
      : // `-i` keeps stdin open for pg_restore; `-e` passes the URL in without
        // it appearing in the container's process list.
        `docker exec -i -e DBURL="$DBURL" ${CONTAINER} ${tool} ${quoted.join(" ")} ${redirect}`;

  return run("/bin/sh", ["-c", command], {
    env: { ...process.env, DBURL: cleaned },
    maxBuffer: 64 * 1024 * 1024,
  });
}

/** True when the tools are reached through Docker, which affects file paths. */
export async function usingDocker(): Promise<boolean> {
  return (await detect()) === "docker";
}

/**
 * Inside the container, `localhost` is the container itself. Rewritten so the
 * same URL works from either side.
 */
export function containerUrl(url: string): string {
  const parsed = new URL(url);
  if (["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)) {
    parsed.hostname = "127.0.0.1";
    parsed.port = "5432";
  }
  return parsed.toString();
}
