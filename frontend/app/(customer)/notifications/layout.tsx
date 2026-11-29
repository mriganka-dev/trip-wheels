import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notifications",
  description: "View alerts about your booking requests, owner updates, and trip reminders on Trip Wheels.",
};

export default function NotificationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
