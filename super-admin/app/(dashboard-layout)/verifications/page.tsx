import { Suspense } from "react";
import type { Metadata } from "next";
import { VerificationsClient } from "./verifications-client";

export const metadata: Metadata = {
  title: "Verification queue",
};

export default function VerificationsPage() {
  return (
    <Suspense fallback={null}>
      <VerificationsClient />
    </Suspense>
  );
}
