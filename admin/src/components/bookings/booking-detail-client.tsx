"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Countdown } from "@/components/shared/countdown";
import { DetailRow, PhoneLink } from "@/components/shared/detail-row";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { MapView, PinPicker, type Coordinates } from "@/components/shared/pin-picker";
import {
  AcceptBookingDialog,
  RejectBookingDialog,
} from "@/components/bookings/booking-action-dialogs";
import { useAuth } from "@/hooks/use-auth";
import {
  cancelBooking,
  completeBooking,
  confirmPickupReady,
  confirmVehicle,
  decideModification,
  declineHandover,
  finalizePickupPoint,
  getBooking,
  markNoShow,
  recordHandover,
  reportVehicleUnavailable,
} from "@/lib/api/bookings";
import { getMyVehicles } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import {
  LATE_DISCLOSURE_HOURS,
  NO_SHOW_GRACE_MINUTES,
} from "@/lib/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";

const FINAL_STATUSES = new Set([
  "completed",
  "rejected",
  "expired",
  "cancelled_by_customer",
  "cancelled_by_publisher",
  "vehicle_unavailable",
  "handover_declined",
  "no_show",
]);

export function BookingDetailClient({ bookingId }: { bookingId: string }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [acceptOpen, setAcceptOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [unavailableOpen, setUnavailableOpen] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [noShowOpen, setNoShowOpen] = useState(false);

  const [unavailableReason] = useState("rented_elsewhere");
  const [declineReason] = useState<
    "invalid_id" | "invalid_license" | "name_mismatch" | "other"
  >("invalid_id");

  // Pickup point (Individual)
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupLandmark, setPickupLandmark] = useState("");
  const [pickupPin, setPickupPin] = useState<Coordinates | null>(null);

  // Confirm vehicle
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [chassisNumber, setChassisNumber] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [color, setColor] = useState("");
  const [confirmNotes, setConfirmNotes] = useState("");

  // Handover ticks
  const [idChecked, setIdChecked] = useState(false);
  const [licenseChecked, setLicenseChecked] = useState(false);

  const [busy, setBusy] = useState(false);

  const bookingQuery = useQuery({
    queryKey: queryKeys.bookings.detail(bookingId),
    queryFn: () => getBooking(bookingId),
    refetchInterval: (q) =>
      q.state.data && FINAL_STATUSES.has(q.state.data.status) ? false : 30_000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.mine({ status: "active", limit: 50 }),
    queryFn: () => getMyVehicles({ status: "active", limit: 50 }),
    enabled: Boolean(user),
    retry: false,
  });

  const b = bookingQuery.data;

  useEffect(() => {
    if (!b) return;
    setPickupAddress(b.pickup?.address ?? "");
    setPickupLandmark(b.pickup?.landmark ?? "");
    if (b.pickup?.location?.coordinates?.length === 2) {
      const [lng, lat] = b.pickup.location.coordinates;
      setPickupPin({ lat, lng });
    }
    setChassisNumber(
      b.vehicleConfirmation?.chassisNumber ?? b.vehicle?.chassisNumber ?? ""
    );
    setRegistrationNumber(
      b.vehicleConfirmation?.registrationNumber ??
        b.vehicle?.registrationNumber ??
        ""
    );
    setColor(b.vehicleConfirmation?.color ?? b.vehicle?.color ?? "");
    setConfirmNotes(b.vehicleConfirmation?.notes ?? "");

    try {
      const saved = localStorage.getItem(`tw_handover_${b._id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        setIdChecked(Boolean(parsed.idChecked));
        setLicenseChecked(Boolean(parsed.licenseChecked));
      }
    } catch {
      // Ignore storage error
    }
  }, [b]);

  const updateHandoverChecks = (nextId: boolean, nextLic: boolean) => {
    setIdChecked(nextId);
    setLicenseChecked(nextLic);
    if (b) {
      try {
        localStorage.setItem(
          `tw_handover_${b._id}`,
          JSON.stringify({ idChecked: nextId, licenseChecked: nextLic })
        );
      } catch {
        // Ignore storage error
      }
    }
  };

  const refreshBooking = async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.bookings.detail(bookingId),
    });
    await queryClient.invalidateQueries({
      queryKey: queryKeys.bookings.received(),
    });
  };

  const runAction = async (fn: () => Promise<unknown>, successMsg: string) => {
    setBusy(true);
    try {
      await fn();
      await refreshBooking();
      toast.success(successMsg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  if (bookingQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (bookingQuery.isError || !b) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Could not load booking details.</AlertDescription>
      </Alert>
    );
  }

  const nowMs = Date.now();
  const startMs = new Date(b.startAt).getTime();
  const hoursToPickup = (startMs - nowMs) / (1000 * 60 * 60);
  const noShowAvailableAt = new Date(startMs + NO_SHOW_GRACE_MINUTES * 60 * 1000);
  const canMarkNoShow = nowMs >= noShowAvailableAt.getTime();
  const pendingMod = b.modificationRequests?.find((m) => m.status === "pending");
  const isFinal = FINAL_STATUSES.has(b.status);
  const otherVehicles = (vehiclesQuery.data?.items ?? []).filter(
    (v) => v.type === b.vehicle?.type && v._id !== b.vehicle?._id
  );

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Booking details" />

      {b.vehicleConfirmation?.missedAt && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The vehicle confirmation deadline has passed. Confirm now.
          </AlertDescription>
        </Alert>
      )}

      {b.isOverdue && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The return time has passed. Mark the trip complete once the vehicle is returned.
          </AlertDescription>
        </Alert>
      )}

      {b.hasOpenIssue && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>There is an open issue on this booking.</span>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/issues" />}
            >
              View issues
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {isFinal && (
        <Alert>
          <AlertDescription>
            This booking is closed. Nothing more is needed.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="border-b border-border flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">Booking {b.bookingCode}</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {b.vehicle?.brand} {b.vehicle?.model} · {formatDateTime(b.startAt)} -{" "}
              {formatDateTime(b.endAt)}
            </p>
          </div>
          <StatusBadge kind="booking" status={b.status} />
        </CardHeader>

        <CardContent className="p-6 flex flex-wrap items-center gap-3">
          {b.status === "requested" && (
            <>
              {b.responseDeadlineAt && (
                <div className="mr-auto flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Response deadline:</span>
                  <Countdown deadline={b.responseDeadlineAt} className="font-medium" />
                </div>
              )}
              <Button type="button" onClick={() => setAcceptOpen(true)}>
                Accept request
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectOpen(true)}
              >
                Reject request
              </Button>
            </>
          )}

          {b.status === "confirmed" && (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setUnavailableOpen(true)}
              >
                This vehicle is not available
              </Button>
              {nowMs < startMs && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => setCancelOpen(true)}
                  className="text-destructive hover:text-destructive"
                >
                  Cancel booking
                </Button>
              )}
            </>
          )}

          {b.status === "ongoing" && (
            <Button
              type="button"
              disabled={busy}
              onClick={() => setCompleteOpen(true)}
            >
              Complete trip
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Customer</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <DetailRow label="Name" value={b.customer?.fullName || "Customer"} />
            <DetailRow
              label="Phone"
              value={
                b.customer?.phone ? (
                  <PhoneLink phone={b.customer.phone} />
                ) : (
                  <span className="text-muted-foreground">
                    Available after you accept.
                  </span>
                )
              }
            />
            {b.customerNote && <DetailRow label="Note" value={b.customerNote} />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Dates and vehicle</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <DetailRow label="Pickup" value={formatDateTime(b.startAt)} />
            <DetailRow label="Return" value={formatDateTime(b.endAt)} />
            <DetailRow
              label="Vehicle"
              value={`${b.vehicle?.brand ?? ""} ${b.vehicle?.model ?? ""}`}
            />
            {b.pricingSnapshot?.estimatedTotal !== undefined && (
              <DetailRow
                label="Estimated rent"
                value={formatCurrency(b.pricingSnapshot.estimatedTotal)}
              />
            )}
            <p className="text-xs text-muted-foreground pt-3">
              You collect the rent from the customer at pickup.
            </p>
          </CardContent>
        </Card>
      </div>

      {b.status !== "requested" && (
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Pickup point</CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-4">
            {user?.role === "agent" ? (
              <>
                <DetailRow
                  label="Address"
                  value={b.pickup?.address || "Fixed pickup location"}
                />
                {b.pickup?.location?.coordinates?.length === 2 && (
                  <MapView
                    value={{
                      lng: b.pickup.location.coordinates[0],
                      lat: b.pickup.location.coordinates[1],
                    }}
                  />
                )}
              </>
            ) : (
              <div className="flex flex-col gap-4 max-w-xl">
                <p className="text-xs text-muted-foreground">
                  Agree this with the customer by phone, then save it here so they can find you.
                </p>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pickup-addr">Address</Label>
                  <Input
                    id="pickup-addr"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pickup-lm">Landmark</Label>
                  <Input
                    id="pickup-lm"
                    value={pickupLandmark}
                    onChange={(e) => setPickupLandmark(e.target.value)}
                  />
                </div>
                <PinPicker value={pickupPin} onChange={setPickupPin} />
                <div>
                  <Button
                    type="button"
                    disabled={busy || !pickupAddress.trim()}
                    onClick={() =>
                      runAction(
                        () =>
                          finalizePickupPoint(b._id, {
                            address: pickupAddress.trim(),
                            landmark: pickupLandmark.trim() || undefined,
                            coordinates: pickupPin
                              ? [pickupPin.lng, pickupPin.lat]
                              : [88.2663, 27.041],
                          }),
                        "Pickup point saved."
                      )
                    }
                  >
                    Save pickup point
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {b.status === "confirmed" && (
        <>
          <Card>
            <CardHeader className="border-b border-border">
              <CardTitle className="text-base">Confirm the exact vehicle</CardTitle>
            </CardHeader>
            <CardContent className="p-6 flex flex-col gap-4 max-w-xl">
              {b.vehicleConfirmation?.dueAt && (
                <p className="text-xs text-muted-foreground">
                  Confirm by {formatDateTime(b.vehicleConfirmation.dueAt)}. The customer sees these details only after you confirm, and checks them against the vehicle at pickup.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                If this is not confirmed in time, the customer is warned and shown other vehicles, and it lowers your reliability score.
              </p>

              {otherVehicles.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <Label>Use a different vehicle</Label>
                  <Select
                    value={selectedVehicleId}
                    onValueChange={(v) => setSelectedVehicleId(v ?? "")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Keep booked vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      {otherVehicles.map((ov) => (
                        <SelectItem key={ov._id} value={ov._id}>
                          {ov.brand} {ov.model} ({ov.registrationNumber || ov.year})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cv-chassis">Chassis number</Label>
                  <Input
                    id="cv-chassis"
                    value={chassisNumber}
                    onChange={(e) => setChassisNumber(e.target.value.toUpperCase())}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cv-reg">Registration number</Label>
                  <Input
                    id="cv-reg"
                    value={registrationNumber}
                    onChange={(e) =>
                      setRegistrationNumber(
                        e.target.value.replace(/\s+/g, "").toUpperCase()
                      )
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cv-color">Color</Label>
                  <Input
                    id="cv-color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cv-notes">Notes</Label>
                  <Input
                    id="cv-notes"
                    value={confirmNotes}
                    onChange={(e) => setConfirmNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  disabled={busy || !chassisNumber.trim() || !registrationNumber.trim()}
                  onClick={() =>
                    runAction(
                      () =>
                        confirmVehicle(b._id, {
                          assignedVehicleId: selectedVehicleId || undefined,
                          chassisNumber: chassisNumber.trim().toUpperCase(),
                          registrationNumber: registrationNumber.trim().toUpperCase(),
                          color: color.trim() || undefined,
                          notes: confirmNotes.trim() || undefined,
                        }),
                      "Vehicle confirmed."
                    )
                  }
                >
                  Confirm vehicle
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={busy || Boolean(b.prePickupConfirmedAt)}
                  onClick={() =>
                    runAction(
                      () => confirmPickupReady(b._id),
                      "Pickup readiness confirmed."
                    )
                  }
                >
                  {b.prePickupConfirmedAt
                    ? `Ready confirmed (${formatDateTime(b.prePickupConfirmedAt)})`
                    : "Yes, I am ready for this pickup"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border">
              <CardTitle className="text-base">Handover</CardTitle>
            </CardHeader>
            <CardContent className="p-6 flex flex-col gap-4">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="chk-id"
                  checked={idChecked}
                  onCheckedChange={(v) =>
                    updateHandoverChecks(Boolean(v), licenseChecked)
                  }
                />
                <Label htmlFor="chk-id" className="text-sm font-normal">
                  I checked the customer&apos;s government ID and the name matches the booking ({b.customer?.fullName})
                </Label>
              </div>

              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="chk-lic"
                  checked={licenseChecked}
                  onCheckedChange={(v) =>
                    updateHandoverChecks(idChecked, Boolean(v))
                  }
                />
                <Label htmlFor="chk-lic" className="text-sm font-normal">
                  I checked a valid driving license for this type of vehicle
                </Label>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="button"
                  disabled={busy || !idChecked || !licenseChecked}
                  onClick={() =>
                    runAction(
                      () =>
                        recordHandover(b._id, {
                          customerIdVerified: true,
                          licenseVerified: true,
                        }),
                      "Vehicle handed over."
                    )
                  }
                >
                  Hand over the vehicle
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setDeclineOpen(true)}
                >
                  Decline handover
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy || !canMarkNoShow}
                  onClick={() => setNoShowOpen(true)}
                >
                  Customer did not arrive
                </Button>
                {!canMarkNoShow && (
                  <span className="text-xs text-muted-foreground">
                    Available after {formatDateTime(noShowAvailableAt)}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {pendingMod && (
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Date change request</CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-4">
            <DetailRow
              label="Requested pickup"
              value={formatDateTime(pendingMod.newStartAt)}
            />
            <DetailRow
              label="Requested return"
              value={formatDateTime(pendingMod.newEndAt)}
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                disabled={busy}
                onClick={() =>
                  runAction(
                    () => decideModification(b._id, pendingMod._id, "accept"),
                    "Date change accepted."
                  )
                }
              >
                Accept change
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() =>
                  runAction(
                    () => decideModification(b._id, pendingMod._id, "reject"),
                    "Date change rejected."
                  )
                }
              >
                Reject change
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">History</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {(b.statusHistory ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">No history yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {(b.statusHistory ?? []).map((h, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <StatusBadge kind="booking" status={h.status} />
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(h.at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AcceptBookingDialog
        booking={b}
        open={acceptOpen}
        onOpenChange={setAcceptOpen}
      />
      <RejectBookingDialog
        booking={b}
        open={rejectOpen}
        onOpenChange={setRejectOpen}
      />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel booking"
        targetLabel={b.bookingCode}
        consequence="Cancelling a confirmed booking lowers your reliability score, and the customer is shown other vehicles."
        actionLabel="Cancel booking"
        destructive
        noteMode="required"
        noteLabel="Reason"
        onConfirm={async (reason) => {
          await cancelBooking(b._id, { reason });
          await refreshBooking();
          toast.success("Booking cancelled.");
        }}
      />

      <ConfirmDialog
        open={completeOpen}
        onOpenChange={setCompleteOpen}
        title="Complete trip"
        targetLabel={b.bookingCode}
        consequence="Mark this trip as completed once the vehicle has been returned."
        actionLabel="Complete trip"
        onConfirm={async () => {
          await completeBooking(b._id);
          await refreshBooking();
          toast.success("Trip completed.");
        }}
      />

      <ConfirmDialog
        open={unavailableOpen}
        onOpenChange={setUnavailableOpen}
        title="This vehicle is not available"
        targetLabel={b.bookingCode}
        consequence={`You must tell the customer at least ${LATE_DISCLOSURE_HOURS} hours before pickup. If you tell them later it counts against your reliability score. (${Math.max(0, Math.floor(hoursToPickup))} h left: ${hoursToPickup >= LATE_DISCLOSURE_HOURS ? "on time" : "late"}).`}
        actionLabel="Report unavailable"
        destructive
        noteMode="optional"
        onConfirm={async (note) => {
          await reportVehicleUnavailable(b._id, {
            reason: unavailableReason as "rented_elsewhere" | "damaged" | "in_service" | "other",
            note: note || undefined,
          });
          await refreshBooking();
          toast.success("Reported vehicle unavailable.");
        }}
      />

      <ConfirmDialog
        open={declineOpen}
        onOpenChange={setDeclineOpen}
        title="Decline handover"
        targetLabel={b.bookingCode}
        consequence="This is recorded for the Admin team and is not counted against you."
        actionLabel="Decline handover"
        destructive
        noteMode="optional"
        onConfirm={async (note) => {
          await declineHandover(b._id, {
            reason: declineReason,
            note: note || undefined,
          });
          await refreshBooking();
          toast.success("Handover declined.");
        }}
      />

      <ConfirmDialog
        open={noShowOpen}
        onOpenChange={setNoShowOpen}
        title="Customer did not arrive"
        targetLabel={b.bookingCode}
        consequence="Mark this booking as customer no-show."
        actionLabel="Confirm no-show"
        destructive
        onConfirm={async () => {
          await markNoShow(b._id);
          await refreshBooking();
          toast.success("Marked as no-show.");
        }}
      />
    </div>
  );
}
