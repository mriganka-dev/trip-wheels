"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { useNavCounts } from "@/hooks/use-nav-counts";
import { getReceivedBookings } from "@/lib/api/bookings";
import { getMyVehicles } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { formatTime } from "@/lib/format";

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function KeyInsightsCard() {
  const { isAuthenticated } = useAuth();
  const counts = useNavCounts(isAuthenticated);

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.mine({ status: "active", limit: 1 }),
    queryFn: () => getMyVehicles({ status: "active", limit: 1 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const activeVehicles = vehiclesQuery.data?.totalItems ?? 0;
  const totalActivity = Math.max(1, counts.bookings + activeVehicles + counts.issues);
  const bookingsPct = Math.round((counts.bookings / totalActivity) * 100);
  const vehiclesPct = Math.round((activeVehicles / totalActivity) * 100);
  const issuesPct = Math.max(0, 100 - bookingsPct - vehiclesPct);

  return (
    <Card className="h-full rounded-xl border border-border">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <ClipboardList className="h-4 w-4" />
          New requests
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          nativeButton={false}
          render={<Link href="/bookings?tab=requests" />}
          aria-label="Open bookings"
          className="h-8 w-8"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold tabular-nums">
            {counts.bookings}
          </span>
          <span className="text-xs text-muted-foreground">awaiting reply</span>
        </div>

        <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted gap-0.5">
          {bookingsPct > 0 && (
            <div className="bg-primary h-full" style={{ width: `${bookingsPct}%` }} />
          )}
          {vehiclesPct > 0 && (
            <div className="bg-chart-2 h-full" style={{ width: `${vehiclesPct}%` }} />
          )}
          {issuesPct > 0 && (
            <div className="bg-warning h-full" style={{ width: `${issuesPct}%` }} />
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
          <div>
            <p className="font-medium text-foreground tabular-nums">{counts.bookings}</p>
            <p>Requests</p>
          </div>
          <div>
            <p className="font-medium text-foreground tabular-nums">{activeVehicles}</p>
            <p>Live</p>
          </div>
          <div>
            <p className="font-medium text-foreground tabular-nums">{counts.issues}</p>
            <p>Issues</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function TodayStatCards() {
  const { isAuthenticated, profile } = useAuth();

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({ limit: 50 }),
    queryFn: () => getReceivedBookings({ limit: 50 }),
    enabled: isAuthenticated,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const bookings = bookingsQuery.data?.items ?? [];
  const now = new Date();

  const newRequests = bookings.filter((b) => b.status === "requested").length;
  const confirmationsDue = bookings.filter(
    (b) => b.status === "confirmed" && !b.vehicleConfirmation?.confirmedAt
  ).length;
  const pickupsToday = bookings.filter(
    (b) =>
      (b.status === "confirmed" || b.status === "ongoing") &&
      isSameDay(new Date(b.startAt), now)
  ).length;
  const reliabilityScore =
    profile?.reliability?.score !== undefined
      ? `${profile.reliability.score}%`
      : "-";

  const stats = [
    { label: "New requests", value: newRequests, href: "/bookings?tab=requests" },
    { label: "Confirmations due", value: confirmationsDue, href: "/bookings?tab=upcoming" },
    { label: "Pickups today", value: pickupsToday, href: "/schedule" },
    { label: "Reliability score", value: reliabilityScore, href: "/reliability" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s) => (
        <Link key={s.label} href={s.href} className="block">
          <Card className="hover:bg-muted/30 transition-colors">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-semibold tabular-nums mt-1">{s.value}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export function FleetTrustCard() {
  const { isAuthenticated } = useAuth();

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({ limit: 50 }),
    queryFn: () => getReceivedBookings({ limit: 50 }),
    enabled: isAuthenticated,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const now = new Date();
  const bookings = bookingsQuery.data?.items ?? [];
  const todayEvents = bookings
    .flatMap((b) => {
      const items: { id: string; time: string; label: string; kind: string; status: string }[] = [];
      if (
        (b.status === "confirmed" || b.status === "ongoing") &&
        isSameDay(new Date(b.startAt), now)
      ) {
        items.push({
          id: `${b._id}-pickup`,
          time: formatTime(b.startAt),
          label: `${b.bookingCode} - ${b.vehicle?.brand ?? ""} ${b.vehicle?.model ?? ""}`,
          kind: "Pickup",
          status: b.status,
        });
      }
      if (b.status === "ongoing" && isSameDay(new Date(b.endAt), now)) {
        items.push({
          id: `${b._id}-return`,
          time: formatTime(b.endAt),
          label: `${b.bookingCode} - ${b.vehicle?.brand ?? ""} ${b.vehicle?.model ?? ""}`,
          kind: "Return",
          status: b.status,
        });
      }
      return items;
    })
    .slice(0, 6);

  return (
    <Card className="h-full rounded-xl border border-border">
      <CardHeader className="border-b border-border flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarClock className="h-4 w-4" />
          <span>Today&apos;s pickups and returns</span>
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/schedule" />}
          className="text-xs text-muted-foreground hover:text-primary"
        >
          Schedule
        </Button>
      </CardHeader>

      <CardContent className="p-4">
        {todayEvents.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
            <span>No pickups or returns today.</span>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {todayEvents.map((ev) => (
              <Link
                key={ev.id}
                href={`/bookings/${ev.id.replace(/-(pickup|return)$/, "")}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-muted/30 px-2 rounded-md"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{ev.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {ev.kind} at {ev.time}
                  </p>
                </div>
                <StatusBadge kind="booking" status={ev.status} />
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
