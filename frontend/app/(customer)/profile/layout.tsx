import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your profile",
  description: "Manage your personal profile details and notification settings on Trip Wheels.",
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
