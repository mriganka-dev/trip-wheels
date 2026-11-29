import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a customer account on Trip Wheels to request bike and car rentals.",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
