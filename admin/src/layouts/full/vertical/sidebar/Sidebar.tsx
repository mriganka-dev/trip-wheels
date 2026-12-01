"use client";

import React from "react";
import NavCollapse from "./nav-collapse";
import SimpleBar from "simplebar-react";
import FullLogo from "../../shared/logo/FullLogo";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "src/components/ui/sidebar";
import { Badge } from "src/components/ui/badge";
import sidebaritems from "./sidebaritems";
import { useAuth } from "@/hooks/use-auth";
import { useNavCounts } from "@/hooks/use-nav-counts";

const SidebarLayout = ({ ...props }: React.ComponentProps<typeof Sidebar>) => {
  const { user, isAuthenticated, verificationStatus } = useAuth();
  const counts = useNavCounts(isAuthenticated);
  const isApproved = verificationStatus === "approved";

  const ownerTypeLabel =
    user?.role === "agent"
      ? "Agent"
      : user?.role === "individual"
        ? "Individual"
        : "";

  return (
    <Sidebar
      variant="inset"
      collapsible="icon"
      {...props}
      className="sidebar-box **:data-[slot=sidebar-inner]:bg-background **:data-[slot=sidebar-inner]:border **:data-[slot=sidebar-inner]:border-border group-data-[state=collapsed]:hover:shadow-xl"
      side="left"
    >
      <SidebarHeader className="p-3 group-data-[state=collapsed]:px-2.5 flex flex-row items-center justify-between border-b border-border">
        <FullLogo />
        <Badge className="group-data-[state=collapsed]:hidden" variant="secondary">
          Partner
        </Badge>
      </SidebarHeader>

      <SidebarContent>
        <SimpleBar style={{ height: "100%" }}>
          <SidebarGroup className="flex items-center justify-center group-data-[state=collapsed]:px-2 px-3 py-4">
            <div className="px-0 group-data-[state=collapsed]:px-0 w-full flex flex-col gap-4">
              <NavCollapse
                menu={sidebaritems}
                className="text-sm"
                counts={counts}
                isApproved={isApproved}
              />
            </div>
          </SidebarGroup>
        </SimpleBar>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
        <div className="hide-menu flex flex-col gap-1 text-xs text-muted-foreground">
          {user && (
            <div className="flex items-center justify-between gap-2 pb-1">
              <span className="truncate font-medium text-foreground">
                {user.fullName}
              </span>
              {ownerTypeLabel && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  {ownerTypeLabel}
                </Badge>
              )}
            </div>
          )}
          <a
            href="https://shadcndashboard.dev/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-primary"
          >
            Shadcn Dashboard
          </a>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default SidebarLayout;
