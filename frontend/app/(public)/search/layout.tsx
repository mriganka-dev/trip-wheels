import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search bikes and cars",
  description: "Search available bikes and cars at your travel destination across India.",
};

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
