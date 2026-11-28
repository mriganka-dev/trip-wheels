import * as React from "react";
import { Badge } from "@/components/ui/badge";
import {
  ACCOUNT_STATUS_META,
  BOOKING_STATUS_META,
  DOCUMENT_STATUS_META,
  ISSUE_STATUS_META,
  SEVERITY_META,
  TASK_STATUS_META,
  VEHICLE_STATUS_META,
  VERIFICATION_STATUS_META,
  type StatusMeta,
  type StatusTone,
} from "@/lib/constants";

export type StatusDomain =
  | "verification"
  | "vehicle"
  | "booking"
  | "issue"
  | "account"
  | "task"
  | "document"
  | "severity";

const DOMAIN_TABLES: Record<StatusDomain, Record<string, StatusMeta>> = {
  verification: VERIFICATION_STATUS_META,
  vehicle: VEHICLE_STATUS_META,
  booking: BOOKING_STATUS_META,
  issue: ISSUE_STATUS_META,
  account: ACCOUNT_STATUS_META,
  task: TASK_STATUS_META,
  document: DOCUMENT_STATUS_META,
  severity: SEVERITY_META,
};

export interface StatusBadgeProps {
  status: string;
  domain?: StatusDomain;
  label?: string;
  tone?: StatusTone;
  className?: string;
}

export function StatusBadge({
  status,
  domain,
  label,
  tone,
  className,
}: StatusBadgeProps) {
  const table = domain ? DOMAIN_TABLES[domain] : undefined;
  const meta = table?.[status];

  const resolvedLabel = label || meta?.label || status.replace(/_/g, " ");
  const resolvedTone: StatusTone = tone || meta?.tone || "neutral";

  return (
    <Badge tone={resolvedTone} variant="outline" className={className}>
      {resolvedLabel}
    </Badge>
  );
}
