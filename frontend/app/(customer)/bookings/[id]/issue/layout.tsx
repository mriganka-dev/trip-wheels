import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Report an issue",
  description: "Report vehicle discrepancy, documentation mismatch, or handover issues to Trip Wheels.",
};

export default function BookingIssueLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
