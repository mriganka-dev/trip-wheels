"use client";

import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { PushSetupCard } from "@/components/shared/push-setup-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/api/notifications";
import { queryKeys } from "@/lib/query-keys";
import { formatDateTime } from "@/lib/format";
import { getSafeRedirectUrl } from "@/lib/safe-redirect";

export default function NotificationsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const notificationsQuery = useQuery({
    queryKey: queryKeys.notifications.list({ limit: 50 }),
    queryFn: () => getNotifications({ limit: 50 }),
    enabled: isAuthenticated,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const items = notificationsQuery.data?.items ?? [];
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead();
      await queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.list({ limit: 50 }),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.list({ limit: 1 }),
      });
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update notifications.");
    }
  };

  const handleOpen = async (id: string, link?: string, isRead?: boolean) => {
    if (!isRead) {
      try {
        await markNotificationRead(id);
        await queryClient.invalidateQueries({
          queryKey: queryKeys.notifications.list({ limit: 50 }),
        });
        await queryClient.invalidateQueries({
          queryKey: queryKeys.notifications.list({ limit: 1 }),
        });
      } catch {
        // Non-blocking
      }
    }
    if (link) {
      router.push(getSafeRedirectUrl(link));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Notifications" />

      <PushSetupCard />

      <Card>
        <CardHeader className="border-b border-border flex flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Notifications</CardTitle>
            {unreadCount > 0 && <Badge>{unreadCount} unread</Badge>}
          </div>

          {unreadCount > 0 && (
            <Button type="button" variant="outline" size="sm" onClick={handleMarkAll}>
              Mark all as read
            </Button>
          )}
        </CardHeader>

        <CardContent className="p-0">
          {notificationsQuery.isLoading ? (
            <div className="p-6 flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              You have no notifications.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((n) => {
                const isRead = Boolean(n.readAt);
                const link = n.data?.bookingId
                  ? `/bookings/${n.data.bookingId}`
                  : n.data?.vehicleId
                    ? `/vehicles/${n.data.vehicleId}`
                    : n.data?.issueId
                      ? `/issues/${n.data.issueId}`
                      : undefined;
                return (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleOpen(n._id, link, isRead)}
                  className={`w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-muted/30 transition-colors cursor-pointer ${
                    !isRead ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {n.title}
                      </span>
                      {!isRead && (
                        <Badge variant="default" className="text-[10px] px-1.5 py-0">
                          New
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {formatDateTime(n.createdAt)}
                  </span>
                </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
