"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-gold/15 blur-[110px]"
      />

      <div className="animate-fade-up surface relative max-w-lg p-8 text-center sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive-soft text-destructive">
          <AlertTriangle className="size-7" />
        </span>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          Something went wrong
        </h1>

        <p className="mt-3 text-muted-foreground">
          An unexpected error occurred while loading the application.
        </p>

        <Button variant="brand" size="lg" className="mt-8 gap-2 px-5" onClick={reset}>
          <RotateCw className="size-4" />
          Try Again
        </Button>
      </div>
    </main>
  );
}
