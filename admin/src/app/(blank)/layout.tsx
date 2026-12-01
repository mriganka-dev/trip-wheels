import BlankLayout from "@/layouts/blank/BlankLayout";

export default function BlankRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <BlankLayout>{children}</BlankLayout>;
}
