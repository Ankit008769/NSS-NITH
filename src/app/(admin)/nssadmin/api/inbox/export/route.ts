import { can, requireActor } from "@/lib/auth/guard";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

/**
 * CSV export of the inbox.
 *
 * Downloading a list of volunteers' names, roll numbers and phone numbers is a
 * bulk export of personal data, so it is gated at PROGRAMME_OFFICER and written
 * to the audit log with a row count — if that file later turns up somewhere it
 * should not, there is a record of who exported it and when.
 */

/**
 * Escapes a value for CSV.
 *
 * The leading apostrophe on formula characters is deliberate: a cell beginning
 * `=`, `+`, `-` or `@` is executed as a formula when the file is opened in Excel
 * or LibreOffice, which turns a volunteer's free-text answer into code running
 * on the officer's machine.
 */
function cell(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${guarded.replace(/"/g, '""')}"`;
}

export async function GET(request: Request): Promise<Response> {
  let actor;
  try {
    actor = await requireActor(can.viewInbox);
  } catch {
    return new Response("Not permitted", { status: 403 });
  }

  const kind = new URL(request.url).searchParams.get("kind") === "feedback"
    ? "feedback"
    : "applications";
  const db = requireDb();

  let header: string[];
  let rows: string[][];

  if (kind === "feedback") {
    const messages = await db.feedbackMessage.findMany({ orderBy: { createdAt: "desc" } });
    header = ["Received", "Name", "Email", "Subject", "Message", "Status"];
    rows = messages.map((m) => [
      m.createdAt.toISOString(),
      m.name,
      m.email,
      m.subject ?? "",
      m.message,
      m.status,
    ]);
  } else {
    const apps = await db.volunteerApplication.findMany({ orderBy: { createdAt: "desc" } });
    header = [
      "Received", "Name", "Roll number", "Branch", "Year",
      "Email", "Phone", "Session", "Motivation", "Status", "Notes",
    ];
    rows = apps.map((a) => [
      a.createdAt.toISOString(),
      a.name,
      a.rollNumber,
      a.branch,
      String(a.year),
      a.email,
      a.phone,
      a.session,
      a.motivation ?? "",
      a.status,
      a.notes ?? "",
    ]);
  }

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: kind === "feedback" ? "FeedbackMessage" : "VolunteerApplication",
    after: { exported: kind, rows: rows.length },
  });

  // BOM so Excel opens UTF-8 correctly — without it Indian names with
  // diacritics arrive mangled.
  const csv =
    "﻿" +
    [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") +
    "\r\n";

  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nss-${kind}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
