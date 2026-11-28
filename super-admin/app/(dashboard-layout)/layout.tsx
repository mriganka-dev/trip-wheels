"use client";
import React from "react";
import Header from "./layout/vertical/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Footer from "./layout/footer";
import { AppSidebar } from "./layout/vertical/sidebar/app-sidebar";
import { cn } from "@/lib/utils";
import RouteErrorBoundary from "@/app/components/shared/route-error-boundary";
import { SessionGuard } from "@/components/auth/session-guard";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SessionGuard>
      <SidebarProvider
        defaultOpen={true}
        style={{ "--sidebar-width-icon": "52px" } as React.CSSProperties}
      >
        <AppSidebar />
        <SidebarInset className="outline outline-border m-2 rounded-none! h-[calc(100svh-1.25rem)] min-h-0 overflow-hidden flex flex-col">
          <Header />
          <div className="flex flex-1 min-h-0 flex-col gap-4 p-4 overflow-y-auto">
            <div className={cn("w-full mx-auto", "container")}>
              <div className=" min-h-[calc(100vh-140px)]">
                <RouteErrorBoundary title="Page error">{children}</RouteErrorBoundary>
              </div>
              <div className="pt-6">
                <Footer />
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </SessionGuard>
  );
}

