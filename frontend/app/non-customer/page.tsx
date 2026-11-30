"use client";

import React from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export default function NonCustomerPage() {
  const { logout, isLoggingOut } = useAuth();

  return (
    <main className="py-24">
      <Container size="narrow">
        <div className="rounded-[24px] bg-white p-8 sm:p-10 text-center max-w-md mx-auto shadow-[var(--shadow-panel)]">
          <p className="text-xs font-semibold tracking-wider text-(--brand) uppercase">
            Traveler Portal
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-(--ink)">
            Account notice
          </h1>
          <p className="mt-4 text-sm text-(--ink-soft) leading-relaxed">
            This account is a publisher or admin account. This site is for travelers.
          </p>
          <div className="mt-8 flex justify-center">
            <Button
              variant="secondary"
              onClick={() => logout()}
              isLoading={isLoggingOut}
            >
              Sign out
            </Button>
          </div>
        </div>
      </Container>
    </main>
  );
}
