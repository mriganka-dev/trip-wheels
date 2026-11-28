import { Suspense } from "react";
import type { Metadata } from "next";
import { DestinationsClient } from "./destinations-client";

export const metadata: Metadata = {
  title: "Destinations",
};

export default function DestinationsPage() {
  return (
    <Suspense fallback={null}>
      <DestinationsClient />
    </Suspense>
  );
}
