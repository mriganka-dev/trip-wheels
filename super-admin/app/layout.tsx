import React from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";

import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "@/components/Themeprovider";
import { Providers } from "@/components/providers";
import { OfflineBanner } from "@/app/components/shared/offline-banner";
import { DASHBOARD_NAME } from "@/lib/constants";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-public-sans",
});

export const metadata: Metadata = {
  title: {
    default: DASHBOARD_NAME,
    template: `%s | ${DASHBOARD_NAME}`,
  },
  description: "Trip Wheels Marketplace Operations and Super Admin Console.",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-sidebar-type="true"
      data-card-shadow="false"
      className={`style-lyra ${bricolage.variable} ${publicSans.variable}`}
    >
      <body className="font-sans antialiased">
        <NextTopLoader color="var(--primary)" showSpinner={false} />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <Providers>
            {children}
            <OfflineBanner />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
