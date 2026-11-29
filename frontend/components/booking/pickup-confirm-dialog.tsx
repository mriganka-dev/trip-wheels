"use client";

import React, { useState } from "react";
import type { Booking } from "@/types/booking";
import { markBookingPickedUp } from "@/lib/api/bookings";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface PickupConfirmDialogProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: Booking) => void;
}

export function PickupConfirmDialog({
  booking,
  isOpen,
  onClose,
  onSuccess,
}: PickupConfirmDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const updated = await markBookingPickedUp(booking._id);
      showToast("Trip started. Vehicle marked as picked up.", "positive");
      onSuccess(updated);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to confirm pickup. Please try again.";
      setError(msg);
      showToast(msg, "negative");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent
        title="Confirm Vehicle Pickup"
        description="Verify vehicle condition and keys collection."
        className="max-w-md rounded-[24px]"
      >
        <div className="space-y-4 py-2 text-sm text-(--ink)">
          <p className="leading-relaxed">
            Please confirm that you have met the owner, verified the vehicle condition and registration, and collected the keys.
          </p>
          <div className="rounded-[16px] bg-(--surface) p-4 text-xs text-(--ink-soft)">
            Marking pickup will transition your booking status to <strong className="text-(--ink)">On trip</strong>.
          </div>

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
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirm}
              isLoading={isSubmitting}
            >
              Confirm Pickup
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
