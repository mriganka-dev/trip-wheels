import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  context?: string;
  href?: string;
  linkLabel?: string;
  trendLabel?: string;
  trendTone?: "brand" | "warning" | "negative" | "neutral";
  isLoading?: boolean;
  className?: string;
}

export function StatCard({
  label,
  value,
  context,
  href,
  linkLabel = "View",
  trendLabel,
  trendTone = "neutral",
  isLoading = false,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("flex flex-col justify-between", className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {label}
          </CardTitle>
          {trendLabel && (
            <Badge tone={trendTone} variant="outline" className="text-[11px]">
              {trendLabel}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div
            className="text-2xl font-bold tracking-tight text-foreground"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {value}
          </div>
        )}

        {(context || href) && (
          <div className="flex items-center justify-between gap-2 pt-1 text-xs">
            {context ? (
              <span className="text-muted-foreground truncate">{context}</span>
            ) : (
              <span />
            )}
            {href && (
              <Link
                href={href}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline shrink-0"
              >
                {linkLabel}
                <ArrowRight className="size-3" />
              </Link>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
