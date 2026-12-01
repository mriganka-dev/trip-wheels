"use client";

import { cn } from "@/lib/utils";
import { ChevronRight, Lock } from "lucide-react";
import { ChildItem } from "../sidebaritems";
import { Badge } from "@/components/ui/badge";

interface NavItemProps {
  item: ChildItem;
  hasChildren: boolean;
  className?: string;
  isActive?: boolean;
  count?: number;
  locked?: boolean;
}

export default function NavItem({
  item,
  hasChildren,
  className,
  isActive,
  count = 0,
  locked = false,
}: NavItemProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 w-full group relative group-data-[state=collapsed]:px-2.5 px-3 py-2.5 my-0.5 transition-colors duration-150 rounded-lg hover:bg-primary/5",
        isActive && "bg-primary text-primary-foreground hover:bg-primary font-medium",
        className
      )}
    >
      <span className="relative flex items-center gap-2 w-full rounded-md">
        {item.icon && <item.icon className={`h-4 w-4 shrink-0 ${item.color ?? ""}`} />}

        <span className="font-medium hide-menu">{item.name}</span>

        {locked && (
          <Lock
            className="ms-auto h-3.5 w-3.5 shrink-0 opacity-70 hide-menu"
            aria-label="Requires verification"
          />
        )}

        {!locked && count > 0 && (
          <Badge
            variant={isActive ? "secondary" : "default"}
            className="ms-auto hide-menu text-xs px-1.5 py-0 h-5 min-w-5 justify-center rounded-full"
          >
            {count > 99 ? "99+" : count}
          </Badge>
        )}

        {hasChildren && (
          <ChevronRight className="ms-auto h-4 w-4 transition-transform duration-200 group-open/nav:rotate-90 hide-menu" />
        )}
      </span>
    </div>
  );
}
