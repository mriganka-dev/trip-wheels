"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { Countdown } from "@/components/shared/countdown";
import { DetailRow, PhoneLink } from "@/components/shared/detail-row";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  acceptBooking,
  cancelBooking,
  completeBooking,
  confirmPickupReady,
  confirmVehicle,
  declineHandover,
  getBooking,
  markNoShow,
  recordHandover,
  rejectBooking,
  reportVehicleUnavailable,
} from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

const FINAL_STATUSES = new Set([
  "completed",
  "no_show",
  "handover_declined",
  "rejected",
  "expired",
  "cancelled",
  "vehicle_unavailable",
]);

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const [acceptOpen, setAcceptOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [unavailOpen, setUnavailOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);

  const [chassis, setChassis] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [color, setColor] = useState("");
  const [notes, setNotes] = useState("");

  const [idChecked, setIdChecked] = useState(false);
  const [licenseChecked, setLicenseChecked] = useState(false);

  const bookingQuery = useQuery({
    queryKey: queryKeys.bookings.detail(id),
    queryFn: () => getBooking(id),
    refetchInterval: (q) =>
      q.state.data && FINAL_STATUSES.has(q.state.data.status) ? false : 30_000,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.detail(id) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
  };

  const acceptMutation = useMutation({
    mutationFn: () => acceptBooking(id, {}),
    onSuccess: () => {
      toast.success("Request accepted.");
      setAcceptOpen(false);
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const rejectMutation = useMutation({
    mutationFn: (reason?: string) => rejectBooking(id, { reason }),
    onSuccess: () => {
      toast.success("Request rejected.");
      setRejectOpen(false);
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const confirmVehMutation = useMutation({
    mutationFn: () =>
      confirmVehicle(id, {
        chassisNumber: chassis.trim(),
        registrationNumber: regNumber.trim().toUpperCase(),
        color: color.trim() || undefined,
        notes: notes.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Vehicle confirmed.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const readyMutation = useMutation({
    mutationFn: () => confirmPickupReady(id),
    onSuccess: () => {
      toast.success("Pickup readiness confirmed.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const handoverMutation = useMutation({
    mutationFn: () => recordHandover(id, {}),
    onSuccess: () => {
      toast.success("Vehicle handed over.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const declineMutation = useMutation({
    mutationFn: (note?: string) =>
      declineHandover(id, { reason: "other", notes: note }),
    onSuccess: () => {
      toast.success("Handover declined.");
      setDeclineOpen(false);
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const noShowMutation = useMutation({
    mutationFn: () => markNoShow(id),
    onSuccess: () => {
      toast.success("Marked as no show.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const completeMutation = useMutation({
    mutationFn: () => completeBooking(id, {}),
    onSuccess: () => {
      toast.success("Trip completed.");
      setCompleteOpen(false);
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const cancelMutation = useMutation({
    mutationFn: (reason?: string) =>
      cancelBooking(id, { reason: reason ?? "Cancelled by partner" }),
    onSuccess: () => {
      toast.success("Booking cancelled.");
      setCancelOpen(false);
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  const unavailMutation = useMutation({
    mutationFn: (note?: string) =>
      reportVehicleUnavailable(id, { reason: "other", notes: note }),
    onSuccess: () => {
      toast.success("Reported vehicle unavailable.");
      setUnavailOpen(false);
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed."),
  });

  if (bookingQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const b = bookingQuery.data;
  if (!b) {
    return <p className="text-sm text-muted-foreground">Booking not found.</p>;
  }

  const customerName = typeof b.customer === "object" ? b.customer.name : "Customer";
  const customerPhone = typeof b.customer === "object" ? b.customer.phone : undefined;
  const vehicleName =
    typeof b.vehicle === "object" ? `${b.vehicle.brand} ${b.vehicle.model}` : "Vehicle";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{b.bookingCode}</h1>
          <StatusBadge label={b.status} />
        </div>
        <Button variant="outline" size="sm" render={<Link href="/bookings" />}>
          Back
        </Button>
      </div>

      {b.vehicleConfirmation?.missedAt && (
        <Alert variant="destructive">
          <AlertTitle>Vehicle confirmation overdue</AlertTitle>
          <AlertDescription>
            The vehicle confirmation deadline has passed. Confirm now.
          </AlertDescription>
        </Alert>
      )}

      {b.isOverdue && (
        <Alert variant="destructive">
          <AlertTitle>Return overdue</AlertTitle>
          <AlertDescription>The return time has passed.</AlertDescription>
        </Alert>
      )}

      {b.hasOpenIssue && (
        <Alert>
          <AlertTitle>Open issue</AlertTitle>
          <AlertDescription className="flex items-center justify-between">
            <span>There is an open issue on this booking.</span>
            <Button size="sm" variant="outline" render={<Link href="/issues" />}>
              View issues
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {b.status === "requested" && (
        <Card>
          <CardHeader>
            <CardTitle>Response deadline</CardTitle>
            <CardDescription>
              {b.responseDeadlineAt ? (
                <Countdown deadline={b.responseDeadlineAt} />
              ) : (
                "Reply to this request."
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button onClick={() => setAcceptOpen(true)}>Accept</Button>
            <Button variant="outline" onClick={() => setRejectOpen(true)}>
              Reject
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Customer</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailRow label="Name" value={customerName} />
          <DetailRow
            label="Phone"
            value={
              customerPhone ? (
                <PhoneLink phone={customerPhone} />
              ) : (
                <span className="text-muted-foreground">Available after you accept.</span>
              )
            }
          />
          {b.customerNote && <DetailRow label="Note" value={b.customerNote} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dates and vehicle</CardTitle>
          <CardDescription>
            You collect the rent from the customer at pickup.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DetailRow label="Vehicle" value={vehicleName} />
          <DetailRow label="Pickup" value={b.pickupDate?.slice(0, 16) ?? "-"} />
          <DetailRow label="Return" value={b.returnDate?.slice(0, 16) ?? "-"} />
          <DetailRow label="Total price" value={b.totalPrice ?? "-"} />
        </CardContent>
      </Card>

      {b.status === "confirmed" && !b.vehicleConfirmed && (
        <Card>
          <CardHeader>
            <CardTitle>Confirm the exact vehicle</CardTitle>
            <CardDescription>
              The customer sees these details only after you confirm, and checks them against the vehicle at pickup.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="bd-chassis">Chassis number</Label>
                <Input
                  id="bd-chassis"
                  value={chassis}
                  onChange={(e) => setChassis(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="bd-reg">Registration number</Label>
                <Input
                  id="bd-reg"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value.toUpperCase())}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="bd-color">Color</Label>
                <Input
                  id="bd-color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="bd-notes">Notes</Label>
                <Input
                  id="bd-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
            <Button
              disabled={!chassis.trim() || !regNumber.trim() || confirmVehMutation.isPending}
              onClick={() => confirmVehMutation.mutate()}
            >
              Confirm vehicle
            </Button>
          </CardContent>
        </Card>
      )}

      {b.status === "confirmed" && (
        <Card>
          <CardHeader>
            <CardTitle>Pickup & handover</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="outline"
              size="sm"
              disabled={readyMutation.isPending}
              onClick={() => readyMutation.mutate()}
            >
              Yes, I am ready for this pickup
            </Button>

            <div className="space-y-2 border-t pt-3">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={idChecked}
                  onCheckedChange={(v) => setIdChecked(Boolean(v))}
                />
                <span>
                  I checked the customer&apos;s government ID and the name matches the booking ({customerName})
                </span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={licenseChecked}
                  onCheckedChange={(v) => setLicenseChecked(Boolean(v))}
                />
                <span>
                  I checked a valid driving license for this type of vehicle
                </span>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                disabled={!idChecked || !licenseChecked || handoverMutation.isPending}
                onClick={() => handoverMutation.mutate()}
              >
                Hand over the vehicle
              </Button>
              <Button variant="outline" onClick={() => setDeclineOpen(true)}>
                Decline handover
              </Button>
              <Button
                variant="outline"
                disabled={noShowMutation.isPending}
                onClick={() => noShowMutation.mutate()}
              >
                Customer did not arrive
              </Button>
              <Button variant="ghost" onClick={() => setUnavailOpen(true)}>
                This vehicle is not available
              </Button>
              <Button variant="ghost" onClick={() => setCancelOpen(true)}>
                Cancel booking
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {b.status === "ongoing" && (
        <Card>
          <CardHeader>
            <CardTitle>Complete trip</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setCompleteOpen(true)}>Complete trip</Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={acceptOpen}
        onOpenChange={setAcceptOpen}
        title="Accept this request"
        targetName={b.bookingCode}
        consequence="The customer will be able to see your phone number and pickup details after you accept."
        actionLabel="Accept request"
        isBusy={acceptMutation.isPending}
        onConfirm={() => acceptMutation.mutate()}
      />

      <ConfirmDialog
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        title="Reject this request"
        targetName={b.bookingCode}
        consequence="The customer will be shown other vehicles. Rejecting too often lowers your reliability score."
        actionLabel="Reject request"
        destructive
        noteMode="optional"
        noteLabel="Reason (optional)"
        isBusy={rejectMutation.isPending}
        onConfirm={(n) => rejectMutation.mutate(n)}
      />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel booking"
        targetName={b.bookingCode}
        consequence="Cancelling a confirmed booking lowers your reliability score, and the customer is shown other vehicles."
        actionLabel="Cancel booking"
        destructive
        noteMode="required"
        noteLabel="Reason"
        isBusy={cancelMutation.isPending}
        onConfirm={(n) => cancelMutation.mutate(n)}
      />

      <ConfirmDialog
        open={unavailOpen}
        onOpenChange={setUnavailOpen}
        title="This vehicle is not available"
        targetName={b.bookingCode}
        consequence="You must tell the customer at least 24 hours before pickup. If you tell them later it counts against your reliability score."
        actionLabel="Report unavailable"
        destructive
        noteMode="optional"
        isBusy={unavailMutation.isPending}
        onConfirm={(n) => unavailMutation.mutate(n)}
      />

      <ConfirmDialog
        open={declineOpen}
        onOpenChange={setDeclineOpen}
        title="Decline handover"
        targetName={b.bookingCode}
        consequence="This is recorded for the Admin team and is not counted against you."
        actionLabel="Decline handover"
        destructive
        noteMode="optional"
        isBusy={declineMutation.isPending}
        onConfirm={(n) => declineMutation.mutate(n)}
      />

      <ConfirmDialog
        open={completeOpen}
        onOpenChange={setCompleteOpen}
        title="Complete trip"
        targetName={b.bookingCode}
        consequence="Mark this trip as completed now."
        actionLabel="Complete trip"
        isBusy={completeMutation.isPending}
        onConfirm={() => completeMutation.mutate()}
      />
    </div>
  );
}
