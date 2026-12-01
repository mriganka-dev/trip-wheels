"use client";

import { useState } from "react";
import { Check, Copy, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPhone, getTelLink } from "@/lib/format";
import { cn } from "@/lib/utils";

export function DetailRow({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-2.5 border-b border-border last:border-b-0",
        className
      )}
    >
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="text-sm font-medium text-foreground">{value}</div>
    </div>
  );
}

export function CopyButton({
  value,
  label = "Copy",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="h-7 px-2 gap-1 text-xs"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

export function PhoneLink({ phone }: { phone: string }) {
  return (
    <div className="inline-flex items-center gap-2">
      <a
        href={getTelLink(phone)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <Phone className="h-3.5 w-3.5" />
        {formatPhone(phone)}
      </a>
      <CopyButton value={phone} />
    </div>
  );
}

export function StickyActionBar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2 bg-background border-t border-border p-4",
        className
      )}
    >
      {children}
    </div>
  );
}
