"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected errors for review
  }, [error]);

  return (
    <main className="py-24">
      <Container size="narrow">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wider text-(--negative)">
            Error
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-(--ink)">
            Something went wrong
          </h1>
          <p className="mt-3 text-base text-(--ink-soft) max-w-md mx-auto">
            {error.message || "An unexpected error occurred while loading this page."}
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Button variant="primary" onClick={() => reset()} withArrow>
              Try again
            </Button>
            <Link
              href="/"
              className="inline-flex items-center justify-center font-medium text-sm h-14 px-6 rounded-[14px] border border-(--line) bg-white text-(--ink) hover:bg-(--surface) transition-colors"
            >
              Go to home
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
