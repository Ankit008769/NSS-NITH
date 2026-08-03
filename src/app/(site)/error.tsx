"use client";

import { useEffect } from "react";
import { KonarkWheel } from "@/components/brand/konark-wheel";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Phase 8 sends this to the monitoring service. The digest is what ties a user's
    // report to a specific server-side failure.
    console.error(error);
  }, [error]);

  return (
    <div className="container-content py-16 text-center">
      <KonarkWheel size={56} className="mx-auto text-ink-300" />
      <p className="mt-6 text-sm font-bold tracking-widest text-ink-500 uppercase">
        Error
      </p>
      <h1 className="mt-2 text-h1">Something went wrong</h1>
      <p className="measure mx-auto mt-3 text-ink-700">
        This page could not be loaded. Please try again. If the problem continues,
        report it through the feedback form.
      </p>
      {error.digest && (
        <p className="mt-2 text-sm text-ink-500" data-tabular>
          Reference: {error.digest}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset} variant="primary">
          Try again
        </Button>
        <ButtonLink href="/" variant="secondary">
          Go to the home page
        </ButtonLink>
        <ButtonLink href="/feedback" variant="ghost">
          Report the problem
        </ButtonLink>
      </div>
    </div>
  );
}
