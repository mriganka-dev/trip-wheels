import type { Metadata } from "next";
import { VehicleReviewClient } from "./vehicle-review-client";

export const metadata: Metadata = {
  title: "Vehicle review",
};

export default async function VehicleReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VehicleReviewClient vehicleId={id} />;
}
