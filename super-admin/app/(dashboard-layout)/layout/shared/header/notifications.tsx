"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/lib/api/notifications";
import { queryKeys } from "@/lib/query-keys";
import { formatWaitingFor } from "@/lib/format";

export default function Notifications({ className }: { className?: string }) {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: queryKeys.notifications.list,
    queryFn: () => getNotifications(1, 10),
    refetchInterval: 60_000,
    retry: false,
  });

  const notifications = data?.items || [];
  const unreadCount =
    data?.unreadCount ?? notifications.filter((n) => !n.readAt).length;

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    } catch {
      // ignore
    }
  };

  return (
    <div className={cn("", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative cursor-pointer"
            />
          }
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 sm:w-96 p-0">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Notifications</span>
              {unreadCount > 0 && (
                <Badge variant="default" className="text-[11px]">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={handleMarkAllRead}
                className="text-xs text-muted-foreground hover:text-foreground cursor-pointer flex items-center gap-1"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </Button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-8 px-4 text-center flex flex-col items-center justify-center">
                <Inbox className="size-6 text-muted-foreground/50 mb-2" />
                <p className="text-xs text-muted-foreground">No notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {notifications.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => {
                      if (!item.readAt) {
                        void handleMarkAsRead(item._id);
                      }
                    }}
                    className={cn(
                      "w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors cursor-pointer",
                      !item.readAt && "bg-muted/30"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-foreground line-clamp-1">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-muted-foreground shrink-0">
                        {formatWaitingFor(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {item.body}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border p-2">
            <Link
              href="/notifications"
              className="block w-full text-center text-xs font-medium text-primary hover:underline py-1.5"
            >
              View all notifications
            </Link>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
