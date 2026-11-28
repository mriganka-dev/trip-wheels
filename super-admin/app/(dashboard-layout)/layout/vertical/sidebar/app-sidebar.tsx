"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import FullLogo from "../../shared/logo/full-logo";
import { NAV_GROUPS, isNavItemActive } from "@/lib/nav";
import { getDashboard } from "@/lib/api/dashboard";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/hooks/use-auth";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { user } = useAuth();

  const { data: counts } = useQuery({
    queryKey: queryKeys.dashboard.overview,
    queryFn: getDashboard,
    refetchInterval: 60_000,
    retry: false,
  });

  const displayName = user?.fullName || "Admin";
  const initials = getInitials(displayName);

  return (
    <Sidebar
      variant="inset"
      collapsible="icon"
      side="left"
      className="sidebar-box **:data-[slot=sidebar-inner]:bg-sidebar **:data-[slot=sidebar-inner]:border **:data-[slot=sidebar-inner]:border-sidebar-border"
      {...props}
    >
      <SidebarHeader className="p-3 group-data-[state=collapsed]:px-2.5 flex flex-row items-center justify-between border-b border-sidebar-border">
        <FullLogo />
      </SidebarHeader>

      <SidebarContent className="overflow-y-auto px-2 py-3">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} className="py-1.5">
            <SidebarGroupLabel className="text-xs font-medium text-muted-foreground px-2 group-data-[state=collapsed]:hidden">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item.href);
                  const count = item.badgeKey && counts ? counts[item.badgeKey] : 0;

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.title}
                        render={<Link href={item.href} />}
                        className={cn(
                          "w-full",
                          active && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                        )}
                      >
                        <item.icon className="size-4 shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </SidebarMenuButton>
                      {count > 0 && (
                        <SidebarMenuBadge
                          className={cn(
                            active
                              ? "bg-primary-foreground/20 text-primary-foreground"
                              : "bg-muted text-foreground"
                          )}
                        >
                          {count}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-2.5 px-1 py-1 group-data-[state=collapsed]:justify-center">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0 group-data-[state=collapsed]:hidden">
            <span className="text-xs font-medium text-foreground truncate">
              {displayName}
            </span>
            <span className="text-[11px] text-muted-foreground truncate">
              {user?.email || "Administrator"}
            </span>
          </div>
        </div>
        <div className="px-1 pt-1 text-[11px] text-muted-foreground group-data-[state=collapsed]:hidden">
          <a
            href="https://shadcndashboard.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground underline-offset-2 hover:underline"
          >
            Shadcn Dashboard
          </a>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
