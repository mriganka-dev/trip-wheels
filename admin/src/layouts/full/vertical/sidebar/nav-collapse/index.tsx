"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NavItem from "../nav-items/index";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";
import { MenuItem, ChildItem } from "../sidebaritems";
import type { NavCounts } from "@/hooks/use-nav-counts";

interface NavCollapseProps {
  menu: MenuItem[];
  className?: string;
  counts?: NavCounts;
  isApproved?: boolean;
}

export default function NavCollapse({
  menu,
  className,
  counts,
  isApproved = true,
}: NavCollapseProps) {
  const pathname = usePathname();
  const { state } = useSidebar();
  const isCollapse = state === "collapsed";

  const isActiveRoute = (item: ChildItem): boolean => {
    if (item.url && pathname === item.url) return true;
    if (item.items) return item.items.some(isActiveRoute);
    return false;
  };

  const getCount = (id?: number | string): number => {
    if (!counts) return 0;
    if (id === "bookings") return counts.bookings;
    if (id === "issues") return counts.issues;
    if (id === "notifications") return counts.notifications;
    return 0;
  };

  return (
    <>
      {menu.map((section, index) => (
        <div key={index}>
          <span
            className={cn(
              "text-xs uppercase block font-semibold text-muted-foreground mb-2 transition-all duration-200",
              isCollapse
                ? "text-center group-hover:text-start group-data-[state=expanded]:text-start"
                : ""
            )}
          >
            {isCollapse ? (
              <>
                <span className="group-hover:hidden group-data-[state=expanded]:hidden">
                  ...
                </span>
                <span className="hidden group-hover:inline group-data-[state=expanded]:inline">
                  {section.heading ?? ""}
                </span>
              </>
            ) : (
              section.heading ?? ""
            )}
          </span>

          {section.items?.map((item: ChildItem, idx) => {
            const hasChildren = Array.isArray(item.items) && item.items.length > 0;
            const active = isActiveRoute(item);
            const locked = Boolean(item.requiresApproval && !isApproved);
            const count = getCount(item.id);

            if (!hasChildren) {
              return (
                <Link
                  key={idx}
                  href={item.url || "#"}
                  prefetch={false}
                  target={item.external ? "_blank" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md transition-all duration-200 ease-in-out",
                    className
                  )}
                >
                  <NavItem
                    item={item}
                    hasChildren={false}
                    isActive={active}
                    count={count}
                    locked={locked}
                  />
                </Link>
              );
            }

            return (
              <details
                key={idx}
                className="group/nav"
                open={active || item.isActive}
              >
                <summary className="cursor-pointer rounded-md flex items-center transition-all duration-200 ease-in-out">
                  <NavItem
                    item={item}
                    hasChildren={true}
                    className={className}
                    isActive={active}
                  />
                </summary>

                <div className="pl-3 ml-5 border-l border-border">
                  {item.items?.map((sub: ChildItem, subIdx) =>
                    sub.items ? (
                      <NavCollapse
                        key={subIdx}
                        menu={[{ items: [sub] }]}
                        className={className}
                        counts={counts}
                        isApproved={isApproved}
                      />
                    ) : (
                      <Link
                        key={subIdx}
                        href={sub.url || "#"}
                        prefetch={false}
                        target={sub.external ? "_blank" : undefined}
                        className={cn(
                          "block rounded-md transition-all duration-200 ease-in-out",
                          className
                        )}
                      >
                        <NavItem
                          item={sub}
                          hasChildren={false}
                          className={cn(
                            "px-2! py-1! my-1!",
                            pathname === sub.url && "bg-primary/5 text-primary"
                          )}
                          isActive={pathname === sub.url}
                          count={getCount(sub.id)}
                        />
                      </Link>
                    )
                  )}
                </div>
              </details>
            );
          })}
        </div>
      ))}
    </>
  );
}
