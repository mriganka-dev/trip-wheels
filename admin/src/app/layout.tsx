import type { Metadata } from "next";
import "@/css/globals.css";
import { Providers } from "@/components/providers/Providers";

export const metadata: Metadata = {
  title: "ShadcnDashboard - Tailwind + Shadcn Next.js",
  description: "Admin Dashboard powered by Next.js, Tailwind CSS, and Shadcn UI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="style-lyra"
      data-sidebar-type="true"
      data-card-shadow="false"
      suppressHydrationWarning
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
