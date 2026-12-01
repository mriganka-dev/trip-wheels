"use client";

import { Badge } from "@/components/ui/badge";
import {
  getBookingStatusMeta,
  getVehicleStatusMeta,
  getVerificationStatusMeta,
  type StatusTone,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const toneClasses: Record<StatusTone, string> = {
  brand: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-warning/15 text-warning-foreground border-warning/30",
  negative: "bg-destructive/10 text-destructive border-destructive/20",
  neutral: "bg-muted text-muted-foreground border-border",
};

export interface StatusBadgeProps {
  kind: "booking" | "vehicle" | "verification";
  status: string;
  className?: string;
}

export function StatusBadge({ kind, status, className }: StatusBadgeProps) {
  const meta =
    kind === "booking"
      ? getBookingStatusMeta(status)
      : kind === "vehicle"
        ? getVehicleStatusMeta(status)
        : getVerificationStatusMeta(status);

  return (
    <Badge
      variant="outline"
      className={cn("font-normal whitespace-nowrap", toneClasses[meta.tone], className)}
    >
      {meta.label}
    </Badge>
  );
}
