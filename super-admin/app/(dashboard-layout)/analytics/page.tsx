import { Suspense } from "react";
import type { Metadata } from "next";
import { AnalyticsClient } from "./analytics-client";

export const metadata: Metadata = {
  title: "Analytics",
};

export default function AnalyticsPage() {
  return (
    <Suspense fallback={null}>
      <AnalyticsClient />
    </Suspense>
  );
}
