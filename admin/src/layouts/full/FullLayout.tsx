"use client";

import { FC, ReactNode } from "react";
import Sidebar from "./vertical/sidebar/Sidebar";
import Header from "./vertical/header/Header";
import { AccessGate } from "@/components/providers/AccessGate";
import { PwaSetup } from "@/components/shared/pwa-setup";
import { SidebarInset, SidebarProvider } from "src/components/ui/sidebar";
import { cn } from "src/lib/utils";
import Footer from "./shared/footer/Footer";

const FullLayout: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <SidebarProvider
      defaultOpen={true}
      style={{ "--sidebar-width-icon": "52px" } as React.CSSProperties}
    >
      <Sidebar />

      <SidebarInset className="border border-border m-2 rounded-none! h-[calc(100vh-1rem)] overflow-y-auto">
        <Header />

        <div className="flex flex-1 flex-col gap-4 p-4">
          <div className={cn("w-full mx-auto flex-1 flex flex-col", "container")}>
            <div className="flex-1">
              <AccessGate><PwaSetup />{children}</AccessGate>
            </div>
            <div className="pt-6">
              <Footer />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default FullLayout;
