"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { Badge } from "src/components/ui/badge";
import { Button } from "src/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "src/components/ui/popover";
import { useAuth } from "@/hooks/use-auth";
import { useNavCounts } from "@/hooks/use-nav-counts";

export default function Notifications({ className }: { className?: string }) {
  const { isAuthenticated } = useAuth();
  const counts = useNavCounts(isAuthenticated);
  const unread = counts.notifications;

  return (
    <div className={`relative group/menu ${className ?? ""}`}>
      <Popover>
        <PopoverTrigger
          aria-label="Notifications"
          className="hover:text-primary relative hover:bg-primary/5 rounded-full h-10 w-10 flex items-center justify-center cursor-pointer"
        >
          <Bell size={20} />
          {unread > 0 && (
            <Badge className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[10px] justify-center rounded-full">
              {unread > 99 ? "99+" : unread}
            </Badge>
          )}
        </PopoverTrigger>

        <PopoverContent align="end" className="w-72 p-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h3 className="text-sm font-semibold">Notifications</h3>
            {unread > 0 && (
              <Badge variant="secondary" className="text-xs">
                {unread} unread
              </Badge>
            )}
          </div>
          <p className="py-4 text-sm text-muted-foreground">
            {unread > 0
              ? `You have ${unread} unread notification${unread === 1 ? "" : "s"}.`
              : "No unread notifications."}
          </p>
          <Button className="w-full" nativeButton={false} render={<Link href="/notifications" />}>
            View all notifications
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  );
}
