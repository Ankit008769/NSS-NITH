"use client";

import { useState } from "react";

import { SubmitButton } from "@/components/admin/form-controls";
import { LoginShell } from "@/components/admin/login-shell";
import { completeEnrolmentAction } from "@/server/admin/actions/auth";

/**
 * Shown exactly once, immediately after enrolment.
 *
 * The codes are held only in this render — they are stored hashed, so there is
 * genuinely no way to show them again. The "continue" button is gated behind an
 * explicit acknowledgement because someone who clicks past this screen without
 * reading it has quietly lost their only way back into a locked-out account.
 */
export function RecoveryCodes({ codes }: { codes: string[] }) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [copied, setCopied] = useState(false);

  const text = codes.join("\n");

  return (
    <LoginShell
      title="Save your recovery codes"
      lead="These let you sign in if you lose your phone. Each one works once."
    >
      <div
        role="alert"
        className="mb-4 rounded-md border border-warning bg-gold-100 px-4 py-3 text-sm font-medium text-ink-900"
      >
        This is the only time these will be shown. They cannot be retrieved later
        — store them somewhere safe now.
      </div>

      <ul
        className="grid grid-cols-2 gap-2 rounded-md border border-ink-300 bg-ink-100 p-4 font-mono text-sm text-ink-900"
        data-tabular
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(text).then(() => setCopied(true));
          }}
          className="min-h-11 rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100"
        >
          Copy to clipboard
        </button>
        <a
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(
            `NSS NIT Hamirpur — admin recovery codes\nGenerated ${new Date().toISOString()}\n\n${text}\n`,
          )}`}
          download="nss-nith-recovery-codes.txt"
          className="inline-flex min-h-11 items-center rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100"
        >
          Download as a file
        </a>
      </div>

      {/* aria-live so the confirmation is announced, not just seen. */}
      <p role="status" className="mt-2 min-h-5 text-sm text-success">
        {copied ? "Copied to your clipboard." : ""}
      </p>

      <label className="mt-5 flex items-start gap-2.5 text-sm text-ink-900">
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(e) => setAcknowledged(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0"
        />
        <span>I have saved these recovery codes somewhere safe.</span>
      </label>

      {/*
        Signing in happens here, not when the codes were generated. The session
        is created by this action so that the page which displays the codes is
        not re-rendered (and redirected away) the moment a session appears.
      */}
      <form action={completeEnrolmentAction} className="mt-4">
        <SubmitButton
          className="w-full"
          pendingLabel="Signing in…"
          disabled={!acknowledged}
        >
          Continue to the admin panel
        </SubmitButton>
        {!acknowledged && (
          <p className="mt-2 text-sm text-ink-500">
            Tick the box above once you have saved your codes.
          </p>
        )}
      </form>
    </LoginShell>
  );
}
