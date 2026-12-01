"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { getReceivedBookings } from "@/lib/api/bookings";
import { getMyVehicles } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { formatDate, formatTime } from "@/lib/format";

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function SchedulePage() {
  const { isAuthenticated } = useAuth();
  const [selectedVehicle, setSelectedVehicle] = useState("all");
  const [showBlocked, setShowBlocked] = useState(false);

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.mine({ limit: 50 }),
    queryFn: () => getMyVehicles({ limit: 50 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({ limit: 50 }),
    queryFn: () => getReceivedBookings({ limit: 50 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const vehicles = vehiclesQuery.data?.items ?? [];
  const bookings = (bookingsQuery.data?.items ?? []).filter((b) => {
    if (b.status !== "confirmed" && b.status !== "ongoing" && b.status !== "requested") {
      return false;
    }
    if (selectedVehicle !== "all" && b.vehicle?._id !== selectedVehicle) {
      return false;
    }
    return true;
  });

  const days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Schedule" />

      <Card>
        <CardHeader className="border-b border-border flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base">Schedule</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">Next 14 days</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Select
              value={selectedVehicle}
              onValueChange={(v) => setSelectedVehicle(v ?? "all")}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All vehicles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All vehicles</SelectItem>
                {vehicles.map((v) => (
                  <SelectItem key={v._id} value={v._id}>
                    {v.brand} {v.model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Switch
                id="show-blocked"
                checked={showBlocked}
                onCheckedChange={setShowBlocked}
              />
              <Label htmlFor="show-blocked" className="text-sm font-normal">
                Show blocked dates
              </Label>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 divide-y divide-border">
          {days.map((day) => {
            const key = toDateKey(day);
            const events = bookings.flatMap((b) => {
              const items: {
                id: string;
                bookingId: string;
                kind: string;
                time: string;
                code: string;
                vehicle: string;
                customer: string;
                status: string;
              }[] = [];

              if (toDateKey(new Date(b.startAt)) === key) {
                items.push({
                  id: `${b._id}-pickup`,
                  bookingId: b._id,
                  kind: "Pickup",
                  time: formatTime(b.startAt),
                  code: b.bookingCode,
                  vehicle: b.vehicle ? `${b.vehicle.brand} ${b.vehicle.model}` : "Vehicle",
                  customer: b.customer?.fullName || "Customer",
                  status: b.status,
                });
              }

              if (toDateKey(new Date(b.endAt)) === key) {
                items.push({
                  id: `${b._id}-return`,
                  bookingId: b._id,
                  kind: "Return",
                  time: formatTime(b.endAt),
                  code: b.bookingCode,
                  vehicle: b.vehicle ? `${b.vehicle.brand} ${b.vehicle.model}` : "Vehicle",
                  customer: b.customer?.fullName || "Customer",
                  status: b.status,
                });
              }

              return items;
            });

            return (
              <div key={key} className="p-5 flex flex-col gap-3">
                <h3 className="text-sm font-semibold">{formatDate(day)}</h3>

                {events.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No pickups or returns.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {events.map((ev) => (
                      <Link
                        key={ev.id}
                        href={`/bookings/${ev.bookingId}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3 hover:bg-muted/30"
                      >
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            {ev.kind} at {ev.time} - {ev.code}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ev.vehicle} · {ev.customer}
                          </span>
                        </div>
                        <StatusBadge kind="booking" status={ev.status} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
