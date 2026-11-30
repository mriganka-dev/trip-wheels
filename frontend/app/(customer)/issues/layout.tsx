import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My issues",
  description: "Track the status and resolution of your reported rental issues on Trip Wheels.",
};

export default function IssuesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
