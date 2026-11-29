import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Enter your 6-digit verification code to activate vehicle booking requests.",
};

export default function VerifyEmailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
