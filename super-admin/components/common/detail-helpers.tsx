"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Inbox,
  Phone,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPhone } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  className?: string;
}

export function DetailRow({ label, value, className }: DetailRowProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 border-b border-border last:border-b-0",
        className
      )}
    >
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="text-sm text-foreground sm:text-right break-words">
        {value ?? "Not provided"}
      </div>
    </div>
  );
}

export interface DetailCardProps {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function DetailCard({
  title,
  action,
  children,
  className,
}: DetailCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function CopyButton({
  value,
  label = "Copy",
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : label}
      title={copied ? "Copied" : label}
      className={cn("cursor-pointer text-muted-foreground", className)}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </Button>
  );
}

export function PhoneLink({
  phone,
  className,
}: {
  phone: string | null | undefined;
  className?: string;
}) {
  if (!phone) {
    return <span className="text-muted-foreground">Not provided</span>;
  }
  const formatted = formatPhone(phone);
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <a
        href={telHref}
        onClick={(e) => e.stopPropagation()}
        className="inline-flex items-center gap-1 text-primary hover:underline"
      >
        <Phone className="size-3.5" />
        <span>{formatted}</span>
      </a>
      <CopyButton value={formatted} label="Copy phone number" />
    </span>
  );
}

export function EmptyState({
  title = "Nothing to show",
  description = "No matching records were found.",
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-12 text-center",
        className
      )}
    >
      <Inbox className="size-8 text-muted-foreground/60 mb-3" />
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-xs text-muted-foreground mt-1 max-w-sm">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  message = "An error occurred while communicating with the server.",
  onRetry,
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-destructive/30 bg-card px-6 py-10 text-center",
        className
      )}
    >
      <AlertCircle className="size-8 text-destructive mb-3" />
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-xs text-muted-foreground mt-1 max-w-sm">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-4 cursor-pointer"
        >
          <RefreshCw className="size-3.5 mr-1.5" />
          Retry
        </Button>
      )}
    </div>
  );
}

export function LoadingCard({
  rows = 4,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <Skeleton className="h-5 w-36" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={`loading-row-${i}`} className="flex justify-between gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
