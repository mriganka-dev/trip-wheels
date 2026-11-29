import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request to book",
  description: "Send a rental request directly to the vehicle owner with pay-at-pickup.",
};

export default function BookVehicleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
