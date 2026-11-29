"use client";

import React from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12">
      <Container size="narrow">
        <div className="rounded-[24px] bg-(--surface) p-8 text-center max-w-md mx-auto space-y-4 border-0 shadow-none">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-(--brand) shadow-2xs">
            <WifiOff className="h-7 w-7" />
          </div>

          <h1 className="text-2xl font-bold text-(--ink) tracking-tight">
            You are offline
          </h1>

          <p className="text-sm text-(--ink-soft) leading-relaxed">
            The internet connection was lost. Please check your network or Wi-Fi connection and try again.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={() => window.location.reload()}
            >
              Retry Connection
            </Button>

            <Link href="/">
              <Button variant="secondary" size="md">
                Go to Home
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
