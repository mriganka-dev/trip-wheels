"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Car, ClipboardList, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailRow } from "@/components/shared/detail-row";
import { useAuth } from "@/hooks/use-auth";
import { useNavCounts } from "@/hooks/use-nav-counts";
import { getMyVehicles } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";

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
          Pending Requests
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          nativeButton={false} render={<Link href="/bookings" />}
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
          <span className="text-xs text-muted-foreground">
            awaiting reply
          </span>
        </div>

        <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted gap-0.5">
          {bookingsPct > 0 && (
            <div
              className="bg-primary h-full"
              style={{ width: `${bookingsPct}%` }}
            />
          )}
          {vehiclesPct > 0 && (
            <div
              className="bg-chart-2 h-full"
              style={{ width: `${vehiclesPct}%` }}
            />
          )}
          {issuesPct > 0 && (
            <div
              className="bg-warning h-full"
              style={{ width: `${issuesPct}%` }}
            />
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

export function FleetTrustCard() {
  const { isAuthenticated, verificationStatus } = useAuth();
  const counts = useNavCounts(isAuthenticated);

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.mine({ limit: 1 }),
    queryFn: () => getMyVehicles({ limit: 1 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const totalVehicles = vehiclesQuery.data?.totalItems ?? 0;

  return (
    <Card className="h-full rounded-xl border border-border">
      <CardHeader className="border-b border-border flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="h-4 w-4" />
          <span>Fleet &amp; Trust</span>
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false} render={<Link href="/vehicles" />}
          className="text-xs text-muted-foreground hover:text-primary gap-1"
        >
          <Car className="h-3.5 w-3.5" />
          Vehicles
        </Button>
      </CardHeader>

      <CardContent className="pt-2">
        <DetailRow
          label="Verification"
          value={<StatusBadge kind="verification" status={verificationStatus} />}
        />
        <DetailRow
          label="Total vehicles"
          value={<span className="tabular-nums">{totalVehicles}</span>}
        />
        <DetailRow
          label="Open issues"
          value={<span className="tabular-nums">{counts.issues}</span>}
        />
        <DetailRow
          label="Unread alerts"
          value={<span className="tabular-nums">{counts.notifications}</span>}
        />
      </CardContent>
    </Card>
  );
}
