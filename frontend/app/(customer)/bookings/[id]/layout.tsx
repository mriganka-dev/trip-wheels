import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking details",
  description: "Track booking status, owner contact details, and pickup checklist on Trip Wheels.",
};

export default function BookingDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
