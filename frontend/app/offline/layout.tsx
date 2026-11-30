import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "You are offline",
  description: "Internet connection was lost. Please check your network connection and retry.",
};

export default function OfflineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
