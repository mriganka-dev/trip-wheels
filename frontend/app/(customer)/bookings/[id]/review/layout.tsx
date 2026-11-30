import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Leave a review",
  description: "Share feedback on your vehicle rental experience and owner service on Trip Wheels.",
};

export default function BookingReviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
