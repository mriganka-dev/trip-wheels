"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeft } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import LightDark from "../../shared/header/light-dark";
import Notifications from "../../shared/header/notifications";
import Profile from "../../shared/header/profile";
import { getPageTitleForPath } from "@/lib/nav";

export default function Header() {
  const { toggleSidebar } = useSidebar();
  const pathname = usePathname();
  const currentTitle = getPageTitleForPath(pathname);

  return (
    <header className="sticky top-0 z-10 h-14 bg-background border-b border-border flex items-center">
      <div className="flex w-full items-center justify-between px-4 gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label="Toggle navigation sidebar"
            className="cursor-pointer shrink-0"
          >
            <PanelLeft className="size-4" />
          </Button>
          <Separator
            orientation="vertical"
            className="h-4 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center self-center mx-1 shrink-0"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink render={<Link href="/" />}>
                  Console
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:inline-flex" />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium truncate">
                  {currentTitle}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <LightDark />
          <Notifications />
          <Profile />
        </div>
      </div>
    </header>
  );
}
