import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { hash } from "@node-rs/argon2";

import type { Role } from "../src/generated/prisma/enums";

import { createScriptClient } from "./db-client";

/**
 * Creates the first administrator, or resets an existing one's password.
 *
 * The password is prompted for with echo suppressed rather than taken from an
 * argument or an environment variable, so it does not end up in shell history,
 * `ps` output, or a CI log.
 *
 * TOTP is deliberately *not* set up here. The account is created with
 * `totpEnabled: false`, and the first sign-in forces enrolment in the browser —
 * so the seed is generated on the machine that will hold the authenticator, and
 * never passes through a terminal.
 */

const ARGON2ID = 2;
const MIN_PASSWORD_LENGTH = 12;
const ROLES: Role[] = ["SUPER_ADMIN", "PROGRAMME_OFFICER", "EDITOR", "CONTRIBUTOR"];

const db = createScriptClient();

/**
 * Reads a line without echoing it, by swallowing writes to stdout while the
 * answer is being typed. Keeps the password out of the terminal scrollback as
 * well as out of shell history.
 */
async function askHidden(
  rl: ReturnType<typeof createInterface>,
  prompt: string,
): Promise<string> {
  type Write = typeof stdout.write;
  const originalWrite: Write = stdout.write.bind(stdout);
  let muted = false;

  stdout.write = ((chunk: unknown, ...rest: unknown[]) => {
    if (muted && typeof chunk === "string" && !chunk.includes("\n")) return true;
    return (originalWrite as (...args: unknown[]) => boolean)(chunk, ...rest);
  }) as Write;

  const promise = rl.question(prompt);
  muted = true;
  try {
    return await promise;
  } finally {
    muted = false;
    stdout.write = originalWrite;
    originalWrite("\n");
  }
}

async function main(): Promise<void> {
  const rl = createInterface({ input: stdin, output: stdout });

  try {
    const email = (await rl.question("Email: ")).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("That does not look like an email address.");
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      console.log(`\nUser ${email} already exists (${existing.role}).`);
      const confirm = (await rl.question("Reset their password? [y/N] ")).trim();
      if (confirm.toLowerCase() !== "y") {
        console.log("Nothing changed.");
        return;
      }
    }

    const name = existing
      ? existing.name
      : (await rl.question("Full name: ")).trim() || email;

    let role: Role = "SUPER_ADMIN";
    if (!existing) {
      const answer = (
        await rl.question(`Role [${ROLES.join(" / ")}] (default SUPER_ADMIN): `)
      )
        .trim()
        .toUpperCase();
      if (answer) {
        if (!ROLES.includes(answer as Role)) {
          throw new Error(`Role must be one of: ${ROLES.join(", ")}`);
        }
        role = answer as Role;
      }
    }

    const password = await askHidden(rl, "Password (min 12 chars, not echoed): ");
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    const again = await askHidden(rl, "Confirm password: ");
    if (password !== again) throw new Error("Passwords do not match.");

    const passwordHash = await hash(password, {
      algorithm: ARGON2ID,
      memoryCost: 19_456,
      timeCost: 2,
      parallelism: 1,
    });

    if (existing) {
      await db.user.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          // Resetting a password invalidates every live session for that account.
          sessions: { deleteMany: {} },
        },
      });
      console.log(`\nPassword reset for ${email}. All their sessions were signed out.`);
    } else {
      await db.user.create({
        data: { email, name, passwordHash, role, isActive: true, totpEnabled: false },
      });
      console.log(`\nCreated ${email} as ${role}.`);
    }

    console.log(
      "Sign in at /nssadmin/login — you will be required to set up an " +
        "authenticator app before you can do anything else.",
    );
  } finally {
    rl.close();
  }
}

main()
  .catch((error: unknown) => {
    console.error(`\n${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  })
  .finally(() => {
    void db.$disconnect();
  });
