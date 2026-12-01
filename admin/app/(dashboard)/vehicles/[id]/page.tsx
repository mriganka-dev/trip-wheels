"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailRow } from "@/components/shared/detail-row";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { AvailabilityCalendar } from "@/components/shared/availability-calendar";
import {
  addVehicleUnavailability,
  deleteVehicle,
  getVehicle,
  getVehicleUnavailability,
  pauseVehicle,
  resumeVehicle,
  submitVehicle,
} from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

export default function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [blockFrom, setBlockFrom] = useState("");
  const [blockTo, setBlockTo] = useState("");
  const [blockReason, setBlockReason] = useState("maintenance");

  const vehicleQuery = useQuery({
    queryKey: queryKeys.vehicles.detail(id),
    queryFn: () => getVehicle(id),
  });

  const unavailQuery = useQuery({
    queryKey: queryKeys.vehicles.unavailability(id),
    queryFn: () => getVehicleUnavailability(id),
  });

  const actionMutation = useMutation({
    mutationFn: async (action: "submit" | "pause" | "resume") => {
      if (action === "submit") return submitVehicle(id);
      if (action === "pause") return pauseVehicle(id);
      return resumeVehicle(id);
    },
    onSuccess: () => {
      toast.success("Vehicle updated.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.detail(id) });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteVehicle(id),
    onSuccess: () => {
      toast.success("Vehicle deleted.");
      router.replace("/vehicles");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not delete vehicle.");
    },
  });

  const blockMutation = useMutation({
    mutationFn: () =>
      addVehicleUnavailability(id, {
        startDate: blockFrom,
        endDate: blockTo,
        reason: blockReason as "maintenance" | "rented_elsewhere" | "damaged" | "personal" | "other",
      }),
    onSuccess: () => {
      toast.success("Dates blocked.");
      setBlockFrom("");
      setBlockTo("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.unavailability(id) });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not block dates.");
    },
  });

  if (vehicleQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const v = vehicleQuery.data;
  if (!v) {
    return <p className="text-sm text-muted-foreground">Vehicle not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">
            {v.brand} {v.model}
          </h1>
          <StatusBadge label={v.status} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" render={<Link href={`/vehicles/${id}/edit`} />}>
            Edit
          </Button>
          {(v.status === "draft" || v.status === "rejected") && (
            <Button size="sm" onClick={() => actionMutation.mutate("submit")}>
              Send for review
            </Button>
          )}
          {v.status === "approved" && (
            <Button variant="outline" size="sm" onClick={() => actionMutation.mutate("pause")}>
              Pause
            </Button>
          )}
          {v.status === "paused" && (
            <Button size="sm" onClick={() => actionMutation.mutate("resume")}>
              Resume
            </Button>
          )}
          <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </div>
      </div>

      {v.status === "rejected" && v.rejectionReason && (
        <Alert variant="destructive">
          <AlertTitle>Rejected</AlertTitle>
          <AlertDescription>{v.rejectionReason}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Details & pricing</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailRow label="Type" value={v.type} />
            <DetailRow label="Year" value={v.year} />
            <DetailRow label="Transmission" value={v.transmission} />
            <DetailRow label="Fuel type" value={v.fuelType} />
            <DetailRow label="Price per day" value={v.pricePerDay} />
            <DetailRow label="Registration number" value={v.registrationNumber ?? "-"} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Availability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <AvailabilityCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
            <div className="grid gap-2 sm:grid-cols-3">
              <div>
                <Label htmlFor="b-from">From</Label>
                <Input
                  id="b-from"
                  type="date"
                  value={blockFrom}
                  onChange={(e) => setBlockFrom(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="b-to">To</Label>
                <Input
                  id="b-to"
                  type="date"
                  value={blockTo}
                  onChange={(e) => setBlockTo(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="b-reason">Reason</Label>
                <select
                  id="b-reason"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                >
                  <option value="maintenance">Maintenance</option>
                  <option value="rented_elsewhere">Rented elsewhere</option>
                  <option value="damaged">Damaged</option>
                  <option value="personal">Personal use</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <Button
              size="sm"
              disabled={!blockFrom || !blockTo || blockMutation.isPending}
              onClick={() => blockMutation.mutate()}
            >
              Block dates
            </Button>
            {(unavailQuery.data ?? []).length > 0 && (
              <p className="text-xs text-muted-foreground">
                {(unavailQuery.data ?? []).length} blocked period(s) scheduled.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete vehicle"
        targetName={`${v.brand} ${v.model}`}
        consequence="This permanently removes the vehicle listing. Vehicles with active bookings cannot be deleted."
        actionLabel="Delete"
        destructive
        isBusy={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
