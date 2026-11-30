"use client";

import React, { useState } from "react";
import type { Booking } from "@/types/booking";
import { cancelBooking } from "@/lib/api/bookings";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

interface CancelBookingDialogProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: Booking) => void;
}

export function CancelBookingDialog({
  booking,
  isOpen,
  onClose,
  onSuccess,
}: CancelBookingDialogProps) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const { showToast } = useToast();

  const cancellationWindowHours =
    booking.vehicle?.cancellationPolicy?.freeCancellationHoursBeforePickup ||
    booking.vehicle?.cancellationWindowHours ||
    booking.vehicle?.freeCancellationHours ||
    24;
  const pickupTime = new Date(booking.startAt).getTime();
  const hoursRemaining = (pickupTime - now) / (1000 * 60 * 60);
  const isFree = hoursRemaining >= cancellationWindowHours;

  const handleCancel = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const updated = await cancelBooking(booking._id, reason.trim() || undefined);
      showToast("Booking cancelled successfully", "neutral");
      onSuccess(updated);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to cancel booking. Please try again.";
      setError(msg);
      showToast(msg, "negative");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent
        title={`Cancel Booking ${booking.bookingCode}`}
        description="Please review the cancellation policy before proceeding."
        className="max-w-md rounded-[24px]"
      >
        <div className="space-y-4 py-2">
          {/* Policy Information */}
          <div
            className={`rounded-[16px] p-4 text-xs ${
              isFree
                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                : "bg-amber-50 text-amber-900 border border-amber-200"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isFree ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              )}
              <div>
                <p className="font-bold">
                  Free Cancellation Window: {cancellationWindowHours} hours
                </p>
                <p className="mt-1 leading-relaxed">
                  {isFree
                    ? `You are cancelling ${Math.floor(hoursRemaining)} hours before pickup, which is within the free cancellation window.`
                    : `You are within ${cancellationWindowHours} hours of your scheduled pickup. Late cancellations may affect your account standing.`}
                </p>
              </div>
            </div>
          </div>

          <Field label="Reason for cancellation (optional)" htmlFor="cancel-reason">
            <Textarea
              id="cancel-reason"
              placeholder="Please let the owner know why you are cancelling..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              rows={3}
              disabled={isSubmitting}
            />
          </Field>

          {error && (
            <p className="rounded-[12px] border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {error}
            </p>
          )}

          <div className="flex gap-2 sm:justify-end pt-3">
            <Button
              type="button"
              variant="quiet"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Keep booking
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleCancel}
              isLoading={isSubmitting}
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
