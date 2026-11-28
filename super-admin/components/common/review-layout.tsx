import * as React from "react";
import { StickyActionBar } from "./sticky-action-bar";
import { cn } from "@/lib/utils";

export interface ReviewLayoutProps {
  header?: React.ReactNode;
  factsColumn: React.ReactNode;
  evidenceColumn: React.ReactNode;
  actions?: React.ReactNode;
  actionSummary?: React.ReactNode;
  className?: string;
}

export function ReviewLayout({
  header,
  factsColumn,
  evidenceColumn,
  actions,
  actionSummary,
  className,
}: ReviewLayoutProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {header}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 space-y-4">{factsColumn}</div>
        <div className="lg:col-span-7 space-y-4">{evidenceColumn}</div>
      </div>

      {actions && (
        <StickyActionBar summary={actionSummary}>{actions}</StickyActionBar>
      )}
    </div>
  );
}
