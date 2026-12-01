"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { acceptBooking, rejectBooking } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import { VEHICLE_CONFIRMATION_LEAD_HOURS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";
import type { Booking } from "@/types/booking";

export function AcceptBookingDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [chassisNumber, setChassisNumber] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [color, setColor] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!booking) return;
    setChassisNumber(booking.vehicle?.chassisNumber ?? "");
    setRegistrationNumber(booking.vehicle?.registrationNumber ?? "");
    setColor(booking.vehicle?.color ?? "");
    setNotes("");
    setError(null);
  }, [booking]);

  if (!booking) return null;

  const hoursUntilPickup =
    (new Date(booking.startAt).getTime() - Date.now()) / (1000 * 60 * 60);
  const isLateAcceptance = hoursUntilPickup < VEHICLE_CONFIRMATION_LEAD_HOURS;
  const confirmByTime = new Date(
    new Date(booking.startAt).getTime() -
      VEHICLE_CONFIRMATION_LEAD_HOURS * 60 * 60 * 1000
  );

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isLateAcceptance && (!chassisNumber.trim() || !registrationNumber.trim())) {
      setError("Chassis number and registration number are required.");
      return;
    }

    setBusy(true);
    try {
      await acceptBooking(
        booking._id,
        isLateAcceptance
          ? {
              chassisNumber: chassisNumber.trim().toUpperCase(),
              registrationNumber: registrationNumber.trim().toUpperCase(),
              color: color.trim() || undefined,
              notes: notes.trim() || undefined,
            }
          : undefined
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookings.received() });
      toast.success("Booking request accepted.");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not accept request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Accept this request</DialogTitle>
          <DialogDescription>
            {booking.vehicle?.brand} {booking.vehicle?.model} ({formatDateTime(booking.startAt)} -{" "}
            {formatDateTime(booking.endAt)})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAccept} className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            The customer will be able to see your phone number and pickup details after you accept.
          </p>

          {user?.role === "individual" && (
            <p className="text-sm text-muted-foreground">
              After accepting, agree the exact pickup point with the customer and set it on the booking.
            </p>
          )}

          {isLateAcceptance ? (
            <div className="flex flex-col gap-3 rounded-lg border border-border p-3">
              <p className="text-xs text-muted-foreground">
                Pickup is less than 24 hours away, so confirm the exact vehicle now.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="accept-chassis">Chassis number</Label>
                  <Input
                    id="accept-chassis"
                    value={chassisNumber}
                    onChange={(e) => setChassisNumber(e.target.value.toUpperCase())}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="accept-reg">Registration number</Label>
                  <Input
                    id="accept-reg"
                    value={registrationNumber}
                    onChange={(e) =>
                      setRegistrationNumber(
                        e.target.value.replace(/\s+/g, "").toUpperCase()
                      )
                    }
                    required
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="accept-color">Color</Label>
                  <Input
                    id="accept-color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="accept-notes">Notes</Label>
                  <Input
                    id="accept-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              You will need to confirm the exact vehicle by {formatDateTime(confirmByTime)}.
            </p>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Accepting..." : "Accept request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RejectBookingDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!booking) return null;

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await rejectBooking(booking._id, reason.trim() ? { reason: reason.trim() } : undefined);
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookings.received() });
      toast.success("Booking request rejected.");
      setReason("");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reject request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject this request</DialogTitle>
          <DialogDescription>
            The customer will be shown other vehicles. Rejecting too often lowers your reliability score.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleReject} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reject-reason">Reason (optional)</Label>
            <Textarea
              id="reject-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Share a short reason"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={busy}>
              {busy ? "Rejecting..." : "Reject request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
