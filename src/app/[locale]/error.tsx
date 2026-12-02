"use client";

import { useEffect } from "react";
import { Alert, Button } from "@/components/ui";

/** Error boundary for every page under a locale. */
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-20">
      <Alert variant="error" title="Something went wrong · Une erreur est survenue">
        <p className="mt-1">Please try again. · Veuillez réessayer.</p>
      </Alert>
      <Button className="mt-4" onClick={reset}>
        Retry · Réessayer
      </Button>
    </main>
  );
}
