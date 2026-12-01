"use client";

import { useQuery } from "@tanstack/react-query";
import { getReceivedBookings } from "@/lib/api/bookings";
import { getMyIssues } from "@/lib/api/issues";
import { getNotifications } from "@/lib/api/notifications";
import { queryKeys } from "@/lib/query-keys";

export interface NavCounts {
  bookings: number;
  issues: number;
  notifications: number;
}

export function useNavCounts(enabled: boolean): NavCounts {
  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({ status: "requested", limit: 1 }),
    queryFn: () => getReceivedBookings({ status: "requested", limit: 1 }),
    enabled,
    refetchInterval: 60_000,
    retry: false,
  });

  const issuesQuery = useQuery({
    queryKey: queryKeys.issues.mine({ status: "open", limit: 1 }),
    queryFn: () => getMyIssues({ status: "open", limit: 1 }),
    enabled,
    refetchInterval: 60_000,
    retry: false,
  });

  const notificationsQuery = useQuery({
    queryKey: queryKeys.notifications.list({ limit: 1 }),
    queryFn: () => getNotifications({ limit: 1 }),
    enabled,
    refetchInterval: 60_000,
    retry: false,
  });

  return {
    bookings: bookingsQuery.data?.totalItems ?? 0,
    issues: issuesQuery.data?.totalItems ?? 0,
    notifications: notificationsQuery.data?.unreadCount ?? 0,
  };
}
