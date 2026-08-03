import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { Callout } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Feedback",
  description: "Send feedback about this website to the NSS office at NIT Hamirpur.",
};

export default function FeedbackPage() {
  return (
    <PageShell
      crumbs={[{ label: "Feedback" }]}
      title="Feedback"
      lead="Tell us about broken links, wrong information or accessibility problems."
    >
      <Callout tone="warning" title="Form not yet active">
        This form is laid out but not yet wired up. Submissions will reach the NSS
        office inbox once the administration panel is in place (Phase 5). Until then,
        please use the email address on the contact page.
      </Callout>

      {/*
        The markup is real so the labelling, hints and error patterns can be tested
        with a screen reader now. Every field is labelled, required fields are marked
        in text as well as with `required`, and hints are wired via aria-describedby.
      */}
      <form className="mt-8 space-y-5" aria-describedby="form-status">
        <p id="form-status" className="sr-only">
          This form is not yet accepting submissions.
        </p>

        <Field
          id="name"
          label="Your name"
          required
          hint="As you would like us to address you."
        />
        <Field
          id="email"
          label="Email address"
          type="email"
          required
          hint="So we can reply. Not published anywhere."
        />
        <Field
          id="subject"
          label="Subject"
          hint="For example: broken link on the notices page."
        />

        <div>
          <label htmlFor="message" className="block font-medium text-ink-900">
            Your feedback <span className="text-red-600">(required)</span>
          </label>
          <p id="message-hint" className="mt-1 text-sm text-ink-500">
            Please include the page address if you are reporting a problem.
          </p>
          <textarea
            id="message"
            name="message"
            rows={6}
            required
            disabled
            aria-describedby="message-hint"
            className="mt-2 w-full rounded-md border border-ink-300 bg-paper px-3 py-2 text-body text-ink-900 disabled:bg-ink-100"
          />
        </div>

        <button
          type="submit"
          disabled
          data-hc-edge=""
          className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper disabled:opacity-50"
        >
          Send feedback
        </button>
      </form>
    </PageShell>
  );
}

function Field({
  id,
  label,
  hint,
  type = "text",
  required = false,
}: {
  id: string;
  label: string;
  hint?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium text-ink-900">
        {label}{" "}
        {required && <span className="text-red-600">(required)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-500">
          {hint}
        </p>
      )}
      <input
        type={type}
        id={id}
        name={id}
        required={required}
        disabled
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-2 w-full rounded-md border border-ink-300 bg-paper px-3 py-2 text-body text-ink-900 disabled:bg-ink-100"
      />
    </div>
  );
}
