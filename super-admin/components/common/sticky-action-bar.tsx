import * as React from "react";
import { cn } from "@/lib/utils";

export interface StickyActionBarProps {
  children: React.ReactNode;
  summary?: React.ReactNode;
  className?: string;
}

export function StickyActionBar({
  children,
  summary,
  className,
}: StickyActionBarProps) {
  return (
    <div
      className={cn(
        "sticky -bottom-4 z-10 -mx-4 -mb-4 mt-6 border-t border-border bg-background px-4 py-3",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {summary ? (
          <div className="text-xs text-muted-foreground">{summary}</div>
        ) : (
          <div />
        )}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {children}
        </div>
      </div>
    </div>
  );
}
