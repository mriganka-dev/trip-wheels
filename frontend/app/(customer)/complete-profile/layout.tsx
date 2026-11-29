import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Complete your profile",
  description: "Provide your contact phone number to complete your Trip Wheels customer account.",
};

export default function CompleteProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
