"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailRow } from "@/components/shared/detail-row";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  AvailabilityCalendar,
  type DayState,
} from "@/components/shared/availability-calendar";
import { useAuth } from "@/hooks/use-auth";
import {
  addVehicleUnavailability,
  deleteVehicle,
  getVehicle,
  getVehicleUnavailability,
  pauseVehicle,
  removeVehicleUnavailability,
  resumeVehicle,
  submitVehicle,
} from "@/lib/api/vehicles";
import { getReceivedBookings } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import {
  UNAVAILABILITY_REASONS,
  formatUnavailabilityReason,
} from "@/lib/constants";
import type { UnavailabilityReason } from "@/types/unavailability";
import { formatCurrency, formatDate } from "@/lib/format";

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function markRange(
  map: Record<string, DayState>,
  startStr: string,
  endStr: string,
  state: DayState
) {
  const cur = new Date(startStr);
  const end = new Date(endStr);
  cur.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  while (cur <= end) {
    map[toDateKey(cur)] = state;
    cur.setDate(cur.getDate() + 1);
  }
}

export function VehicleDetailClient({ vehicleId }: { vehicleId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [removeBlockId, setRemoveBlockId] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState<UnavailabilityReason>("maintenance");
  const [blockError, setBlockError] = useState<string | null>(null);
  const [blocking, setBlocking] = useState(false);

  const vehicleQuery = useQuery({
    queryKey: queryKeys.vehicles.detail(vehicleId),
    queryFn: () => getVehicle(vehicleId),
    retry: false,
  });

  const blocksQuery = useQuery({
    queryKey: queryKeys.vehicles.unavailability(vehicleId),
    queryFn: () => getVehicleUnavailability(vehicleId),
    retry: false,
  });

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({ limit: 50 }),
    queryFn: () => getReceivedBookings({ limit: 50 }),
    retry: false,
  });

  const v = vehicleQuery.data;
  const blocks = blocksQuery.data ?? [];
  const vehicleBookings = (bookingsQuery.data?.items ?? []).filter(
    (b) => b.vehicle?._id === vehicleId
  );

  if (vehicleQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (vehicleQuery.isError || !v) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Could not load vehicle details.</AlertDescription>
      </Alert>
    );
  }

  const dayStates: Record<string, DayState> = {};
  for (const b of vehicleBookings) {
    if (b.status === "requested") {
      markRange(dayStates, b.startAt, b.endAt, "requested");
    } else if (b.status === "confirmed" || b.status === "ongoing") {
      markRange(dayStates, b.startAt, b.endAt, "booked");
    }
  }
  for (const blk of blocks) {
    markRange(dayStates, blk.from, blk.to, "blocked");
  }

  const insDays = v.insurance?.expiresAt
    ? Math.ceil(
        (new Date(v.insurance.expiresAt).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const rcNameMismatch =
    v.rc?.ownerName &&
    user?.fullName &&
    v.rc.ownerName.trim().toLowerCase() !== user.fullName.trim().toLowerCase();

  const refreshAll = async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.vehicles.detail(vehicleId),
    });
    await queryClient.invalidateQueries({
      queryKey: queryKeys.vehicles.unavailability(vehicleId),
    });
  };

  const handleAction = async (fn: () => Promise<unknown>, msg: string) => {
    setActionBusy(true);
    try {
      await fn();
      await refreshAll();
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleBlockDates = async (startIso: string, endIso: string) => {
    setBlockError(null);
    setBlocking(true);
    try {
      await addVehicleUnavailability(vehicleId, {
        from: startIso,
        to: endIso,
        reason,
      });
      setFromDate("");
      setToDate("");
      await refreshAll();
      toast.success("Dates blocked.");
    } catch (err) {
      setBlockError(err instanceof Error ? err.message : "Could not block dates.");
    } finally {
      setBlocking(false);
    }
  };

  const handleBlockToday = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);
    handleBlockDates(start.toISOString(), end.toISOString());
  };

  const handleBlockWeekend = () => {
    const now = new Date();
    const day = now.getDay();
    const daysUntilSat = (6 - day + 7) % 7;
    const sat = new Date(now);
    sat.setDate(now.getDate() + daysUntilSat);
    sat.setHours(0, 0, 0, 0);
    const sun = new Date(sat);
    sun.setDate(sat.getDate() + 1);
    sun.setHours(23, 59, 59, 999);
    handleBlockDates(sat.toISOString(), sun.toISOString());
  };

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title={`${v.brand} ${v.model}`} />

      {v.status === "rejected" && v.rejectionReason && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Not approved</AlertTitle>
          <AlertDescription>{v.rejectionReason}</AlertDescription>
        </Alert>
      )}

      {insDays !== null && insDays <= 30 && (
        <Alert variant={insDays <= 0 ? "destructive" : "default"}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {insDays <= 0
              ? "This vehicle is paused. Upload a new insurance document to make it live again."
              : `Insurance expires in ${insDays} day${insDays === 1 ? "" : "s"}.`}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="border-b border-border flex flex-row flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CardTitle className="text-base">
              {v.brand} {v.model} ({v.year})
            </CardTitle>
            <StatusBadge kind="vehicle" status={v.status} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={`/vehicles/${v._id}/edit`} />}
            >
              Edit
            </Button>
            {(v.status === "draft" || v.status === "rejected") && (
              <Button
                size="sm"
                disabled={actionBusy}
                onClick={() =>
                  handleAction(() => submitVehicle(v._id), "Sent for review.")
                }
              >
                Send for review
              </Button>
            )}
            {v.status === "active" && (
              <Button
                variant="outline"
                size="sm"
                disabled={actionBusy}
                onClick={() =>
                  handleAction(() => pauseVehicle(v._id), "Vehicle paused.")
                }
              >
                Pause
              </Button>
            )}
            {v.status === "paused" && (
              <Button
                size="sm"
                disabled={actionBusy}
                onClick={() =>
                  handleAction(() => resumeVehicle(v._id), "Vehicle resumed.")
                }
              >
                Resume
              </Button>
            )}
            <Button
              variant="destructive"
              size="sm"
              disabled={actionBusy}
              onClick={() => setDeleteOpen(true)}
            >
              Delete
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-semibold mb-2">Details</h3>
            <DetailRow label="Type" value={<span className="capitalize">{v.type}</span>} />
            <DetailRow label="Transmission" value={<span className="capitalize">{v.transmission}</span>} />
            <DetailRow label="Fuel type" value={<span className="capitalize">{v.fuelType}</span>} />
            <DetailRow label="Registration number" value={v.registrationNumber || "-"} />
            <DetailRow label="Chassis number" value={v.chassisNumber || "-"} />
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2">Pricing &amp; Documents</h3>
            <DetailRow label="Price per day" value={formatCurrency(v.pricing?.perDay ?? 0)} />
            <DetailRow
              label="Deposit"
              value={v.pricing?.deposit ? formatCurrency(v.pricing.deposit) : "None"}
            />
            <DetailRow label="RC owner name" value={v.rc?.ownerName || "-"} />
            {rcNameMismatch && (
              <p className="text-xs text-muted-foreground py-1">
                Our team may ask you for a document to confirm ownership.
              </p>
            )}
            <DetailRow
              label="Insurance expiry"
              value={v.insurance?.expiresAt ? formatDate(v.insurance.expiresAt) : "-"}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Availability</CardTitle>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AvailabilityCalendar
            selected={selectedDay}
            onSelect={setSelectedDay}
            dayStates={dayStates}
          />

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold">Block dates</h3>
              {blockError && (
                <Alert variant="destructive">
                  <AlertDescription>{blockError}</AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="block-from">From</Label>
                  <Input
                    id="block-from"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="block-to">To</Label>
                  <Input
                    id="block-to"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>Reason</Label>
                <Select value={reason} onValueChange={(val) => setReason(val ?? "maintenance")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNAVAILABILITY_REASONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={!fromDate || !toDate || blocking}
                  onClick={() =>
                    handleBlockDates(
                      new Date(fromDate).toISOString(),
                      new Date(toDate).toISOString()
                    )
                  }
                >
                  Block
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={blocking}
                  onClick={handleBlockToday}
                >
                  Block today
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={blocking}
                  onClick={handleBlockWeekend}
                >
                  Block this weekend
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Upcoming blocks</h3>
              {blocks.length === 0 ? (
                <p className="text-sm text-muted-foreground">No upcoming blocks.</p>
              ) : (
                <div className="divide-y divide-border rounded-lg border border-border">
                  {blocks.map((b) => (
                    <div
                      key={b._id}
                      className="flex items-center justify-between gap-3 p-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">
                          {formatDate(b.from)} - {formatDate(b.to)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatUnavailabilityReason(b.reason)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setRemoveBlockId(b._id)}
                        className="text-destructive hover:text-destructive gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete vehicle"
        targetLabel={`${v.brand} ${v.model}`}
        consequence="Deleting removes this vehicle from your fleet. Vehicles with active bookings cannot be deleted."
        actionLabel="Delete"
        destructive
        onConfirm={async () => {
          await deleteVehicle(v._id);
          await queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.mine() });
          toast.success("Vehicle deleted.");
          router.push("/vehicles");
        }}
      />

      <ConfirmDialog
        open={Boolean(removeBlockId)}
        onOpenChange={(open) => {
          if (!open) setRemoveBlockId(null);
        }}
        title="Remove block"
        consequence="Removing this block makes the vehicle available for these dates again."
        actionLabel="Remove"
        destructive
        onConfirm={async () => {
          if (!removeBlockId) return;
          await removeVehicleUnavailability(v._id, removeBlockId);
          await refreshAll();
          toast.success("Block removed.");
        }}
      />
    </div>
  );
}
