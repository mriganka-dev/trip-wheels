"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Countdown } from "@/components/shared/countdown";
import { StatusBadge } from "@/components/shared/status-badge";
import { getReceivedBookings } from "@/lib/api/bookings";
import { getOwnProfile } from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";

export default function TodayPage() {
  const profileQuery = useQuery({
    queryKey: queryKeys.publisher.profile,
    queryFn: getOwnProfile,
    refetchInterval: 60_000,
  });

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({}),
    queryFn: () => getReceivedBookings({ limit: 50 }),
    refetchInterval: 60_000,
  });

  if (profileQuery.isLoading || bookingsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-36" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-48" />
      </div>
    );
  }

  const profile = profileQuery.data;
  const bookings = bookingsQuery.data?.items ?? [];
  const todayStr = new Date().toISOString().slice(0, 10);

  const requests = bookings.filter((b) => b.status === "requested");
  const confirmationsDue = bookings.filter(
    (b) => b.status === "confirmed" && !b.vehicleConfirmed
  );
  const pickupsToday = bookings.filter(
    (b) =>
      (b.status === "confirmed" || b.status === "ongoing") &&
      b.pickupDate?.slice(0, 10) === todayStr
  );
  const returnsToday = bookings.filter(
    (b) => b.status === "ongoing" && b.returnDate?.slice(0, 10) === todayStr
  );

  const needsAction = [
    ...requests.map((b) => ({
      id: b._id,
      code: b.bookingCode,
      label: "New request",
      vehicle:
        typeof b.vehicle === "object"
          ? `${b.vehicle.brand} ${b.vehicle.model}`
          : "Vehicle",
      deadline: b.responseDeadlineAt,
      href: `/bookings/${b._id}`,
    })),
    ...confirmationsDue.map((b) => ({
      id: b._id,
      code: b.bookingCode,
      label: "Confirm vehicle",
      vehicle:
        typeof b.vehicle === "object"
          ? `${b.vehicle.brand} ${b.vehicle.model}`
          : "Vehicle",
      deadline: b.pickupDate,
      href: `/bookings/${b._id}`,
    })),
  ];

  const notApproved =
    profile?.verificationStatus && profile.verificationStatus !== "approved";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Today</h1>
        <Button variant="outline" size="sm" render={<Link href="/bookings" />}>
          See all bookings
        </Button>
      </div>

      {notApproved && (
        <Alert>
          <AlertTitle>Verification {profile?.verificationStatus}</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>Complete your verification to start receiving bookings.</span>
            <Button size="sm" variant="outline" render={<Link href="/verification" />}>
              Go to Verification
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/bookings?tab=requests">
          <Card className="hover:border-primary/40 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                New requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{requests.length}</div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/bookings?tab=upcoming">
          <Card className="hover:border-primary/40 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Confirmations due
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{confirmationsDue.length}</div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/schedule">
          <Card className="hover:border-primary/40 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pickups today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pickupsToday.length}</div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/reliability">
          <Card className="hover:border-primary/40 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Reliability score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {profile?.reliability?.score ?? "-"}
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Needs your action</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {needsAction.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing needs your action right now.
              </p>
            ) : (
              needsAction.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 border-b pb-3 last:border-b-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {item.label} - {item.code}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.vehicle}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.deadline && (
                      <Countdown
                        deadline={item.deadline}
                        className="text-xs font-medium text-muted-foreground"
                      />
                    )}
                    <Button size="sm" variant="outline" render={<Link href={item.href} />}>
                      Open
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s pickups and returns</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pickupsToday.length === 0 && returnsToday.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No pickups or returns scheduled for today.
              </p>
            ) : (
              [...pickupsToday, ...returnsToday].map((b) => (
                <div
                  key={b._id}
                  className="flex items-center justify-between gap-3 border-b pb-3 last:border-b-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">{b.bookingCode}</p>
                    <p className="text-xs text-muted-foreground">
                      {typeof b.customer === "object" ? b.customer.name : "Customer"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={b.status} />
                    <Button size="sm" variant="outline" render={<Link href={`/bookings/${b._id}`} />}>
                      Open
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
