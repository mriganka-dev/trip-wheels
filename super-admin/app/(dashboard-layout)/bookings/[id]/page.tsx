import type { Metadata } from "next";
import { BookingDetailClient } from "./booking-detail-client";

export const metadata: Metadata = {
  title: "Booking details",
};

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BookingDetailClient bookingId={id} />;
}
