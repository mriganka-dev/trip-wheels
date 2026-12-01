import FullLayout from "@/layouts/full/FullLayout";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FullLayout>{children}</FullLayout>;
}
