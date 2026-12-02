"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, PanelLeft, Search } from "lucide-react";
import { useSidebar } from "src/components/ui/sidebar";
import { Button } from "src/components/ui/button";
import { Input } from "src/components/ui/input";
import { Separator } from "src/components/ui/separator";
import { cn } from "src/lib/utils";
import FullLogo from "../../shared/logo/FullLogo";
import Profile from "./Profile";
import LightDark from "./Light-Dark";
import Notifications from "./Notifications";
import sidebaritems from "../sidebar/sidebaritems";

const allNavItems = sidebaritems.flatMap((section) => section.items ?? []);

const Header = () => {
  const { toggleSidebar } = useSidebar();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const matchedNav =
    allNavItems.find((item) => item.url === pathname) ??
    allNavItems.find((item) => item.url && item.url !== "/" && pathname.startsWith(item.url));
  const currentLabel =
    matchedNav?.name ??
    (pathname === "/"
      ? "Today"
      : pathname
          .split("/")
          .filter(Boolean)
          .pop()
          ?.replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()) ?? "Today");

  const results = query.trim()
    ? allNavItems.filter((item) =>
        item.name.toLowerCase().includes(query.trim().toLowerCase())
      )
    : [];

  return (
    <header className={cn("sticky top-0 z-20 h-14 shrink-0 bg-background border-b border-border")}>
      <nav className="h-full">
        <div className="mx-auto flex items-center justify-between h-full px-4">
          <div className="flex gap-2 items-center">
            <div className="block lg:hidden">
              <FullLogo />
            </div>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle sidebar"
              className="p-2 hover:bg-primary/5 rounded-full transition cursor-pointer"
              onClick={toggleSidebar}
            >
              <PanelLeft size={20} />
            </Button>

            <Separator
              orientation="vertical"
              className="h-5 w-px mx-1 bg-border self-center hidden sm:block"
            />

            <div className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground ml-1" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-foreground transition-colors">
                Partner
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block w-60">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                placeholder="Search..."
                aria-label="Search pages"
                className="pl-9! h-9 rounded-md bg-background"
              />
              {focused && results.length > 0 && (
                <div className="absolute left-0 right-0 top-10 z-30 rounded-lg border border-border bg-popover p-1 shadow-md">
                  {results.map((item) => (
                    <Link
                      key={item.url}
                      href={item.url || "/"}
                      onClick={() => setQuery("")}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                    >
                      {item.icon && <item.icon className="h-4 w-4 text-muted-foreground" />}
                      <span>{item.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <LightDark />
            <Notifications className="sm:block hidden" />
            <Profile />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
