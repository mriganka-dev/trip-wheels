"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { getReceivedBookings } from "@/lib/api/bookings";
import { getMyVehicles } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";

export default function SchedulePage() {
  const [vehicleId, setVehicleId] = useState("all");

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.list({}),
    queryFn: () => getMyVehicles({ limit: 50 }),
  });

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({}),
    queryFn: () => getReceivedBookings({ limit: 100 }),
  });

  if (bookingsQuery.isLoading || vehiclesQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const vehicles = vehiclesQuery.data?.items ?? [];
  const bookings = (bookingsQuery.data?.items ?? []).filter(
    (b) => b.status === "confirmed" || b.status === "ongoing"
  );

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Schedule</h1>
          <p className="text-sm text-muted-foreground">Next 14 days</p>
        </div>

        <select
          value={vehicleId}
          onChange={(e) => setVehicleId(e.target.value)}
          className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
        >
          <option value="all">All vehicles</option>
          {vehicles.map((v) => (
            <option key={v._id} value={v._id}>
              {v.brand} {v.model}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {days.map((day) => {
          const dayBookings = bookings.filter((b) => {
            if (vehicleId !== "all") {
              const bVid = typeof b.vehicle === "object" ? b.vehicle._id : b.vehicle;
              if (bVid !== vehicleId) return false;
            }
            return (
              b.pickupDate?.slice(0, 10) === day ||
              b.returnDate?.slice(0, 10) === day
            );
          });

          return (
            <Card key={day}>
              <CardHeader className="py-3">
                <CardTitle className="text-sm font-medium">{day}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {dayBookings.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No pickups or returns.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {dayBookings.map((b) => (
                      <Link
                        key={b._id}
                        href={`/bookings/${b._id}`}
                        className="flex items-center justify-between rounded-md border p-2 text-sm hover:bg-muted/50"
                      >
                        <div>
                          <span className="font-medium">{b.bookingCode}</span>{" "}
                          <span className="text-muted-foreground">
                            -{" "}
                            {typeof b.vehicle === "object"
                              ? `${b.vehicle.brand} ${b.vehicle.model}`
                              : "Vehicle"}
                          </span>
                        </div>
                        <StatusBadge label={b.status} />
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
