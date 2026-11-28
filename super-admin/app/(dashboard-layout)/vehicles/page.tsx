import { Suspense } from "react";
import type { Metadata } from "next";
import { VehiclesClient } from "./vehicles-client";

export const metadata: Metadata = {
  title: "Vehicle review queue",
};

export default function VehiclesPage() {
  return (
    <Suspense fallback={null}>
      <VehiclesClient />
    </Suspense>
  );
}
