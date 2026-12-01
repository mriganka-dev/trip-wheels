import type { Metadata } from "next";
import "@/css/globals.css";
import { Providers } from "@/components/providers/Providers";
import { DASHBOARD_NAME } from "@/lib/constants";

const defaultTitle = DASHBOARD_NAME;

export const metadata: Metadata = {
  title: {
    default: defaultTitle,
    template: `%s | ${defaultTitle}`,
  },
  description: "Partner dashboard for vehicle rental shops and individual owners",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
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
      data-color-theme="CUSTOM_THEME"
      data-layout="vertical"
      data-boxed-layout="boxed"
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
