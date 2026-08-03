import "server-only";

import { requestMeta } from "@/lib/auth/session";
import { requireDb } from "@/server/db";

/**
 * Append-only audit trail (doc 03 §4, doc 04 §3).
 *
 * GIGW assigns accountability to a named person, which is only meaningful if
 * there is a record of who changed what. Every create/update/delete/publish and
 * every authentication event writes one row.
 */

export type AuditAction =
  | "login.success"
  | "login.failed"
  | "login.throttled"
  | "login.totp_failed"
  | "login.recovery_used"
  | "logout"
  | "totp.enrolled"
  | "create"
  | "update"
  | "delete"
  | "publish"
  | "unpublish"
  | "archive"
  | "upload";

type AuditInput = {
  userId?: string | null;
  action: AuditAction;
  entity: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
};

/** Fields that must never be copied into the trail. */
const REDACTED = new Set([
  "passwordHash",
  "password",
  "totpSecret",
  "tokenHash",
  "codeHash",
  "sessionToken",
]);

/**
 * The audit log is read by people investigating an incident, so it must not
 * itself become a place secrets leak. Values are shallow-copied with sensitive
 * keys replaced.
 */
function redact(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(redact);
  if (typeof value !== "object") return value;

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (REDACTED.has(k)) {
      out[k] = "[redacted]";
    } else if (v instanceof Date) {
      out[k] = v.toISOString();
    } else if (v && typeof v === "object") {
      out[k] = redact(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

/**
 * Never throws. A failed audit write must not roll back the change the user
 * asked for, but it must be loud in the logs — a silently missing trail is worse
 * than a noisy one.
 */
export async function writeAudit(input: AuditInput): Promise<void> {
  try {
    const { ip } = await requestMeta();
    await requireDb().auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        before: input.before === undefined ? undefined : (redact(input.before) as never),
        after: input.after === undefined ? undefined : (redact(input.after) as never),
        ip,
      },
    });
  } catch (error) {
    console.error("[audit] FAILED TO WRITE AUDIT ENTRY", input.action, input.entity, error);
  }
}
