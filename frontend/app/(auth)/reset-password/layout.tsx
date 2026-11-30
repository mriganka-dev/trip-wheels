import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Enter your verification code and set a new password for your Trip Wheels account.",
};

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
