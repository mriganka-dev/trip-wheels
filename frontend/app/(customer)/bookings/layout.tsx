import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My bookings",
  description: "View and manage your active and past vehicle booking requests on Trip Wheels.",
};

export default function BookingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
