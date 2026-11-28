"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "./detail-helpers";
import { cn } from "@/lib/utils";

export interface ChartCardProps {
  title: string;
  summary: string;
  config: ChartConfig;
  hasEnoughData: boolean;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  emptyMessage?: string;
  action?: React.ReactNode;
  children: React.ComponentProps<typeof ChartContainer>["children"];
  className?: string;
}

export function ChartCard({
  title,
  summary,
  config,
  hasEnoughData,
  isLoading = false,
  isError = false,
  onRetry,
  emptyMessage = "Not enough data to render this chart.",
  action,
  children,
  className,
}: ChartCardProps) {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription className="text-xs">{summary}</CardDescription>
        </div>
        {action}
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : isError ? (
          <ErrorState
            message="Failed to load chart data."
            onRetry={onRetry}
            className="py-8"
          />
        ) : !hasEnoughData ? (
          <EmptyState
            title="Insufficient data"
            description={emptyMessage}
            className="py-8"
          />
        ) : (
          <ChartContainer config={config} className="h-64 w-full">
            {children}
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
