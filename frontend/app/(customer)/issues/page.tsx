"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { getMyIssues } from "@/lib/api/issues";
import { queryKeys } from "@/lib/query-keys";
import { ISSUE_STATUS_CONFIG, ISSUE_TYPE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Issue } from "@/types/issue";
import { ChevronRight } from "lucide-react";

export default function IssuesListPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.issues.mine({ status: statusFilter === "all" ? undefined : statusFilter }),
    queryFn: () =>
      getMyIssues(1, 50, statusFilter === "all" ? undefined : statusFilter),
  });

  const issues: Issue[] = data?.items || [];

  return (
    <div className="py-8 sm:py-12">
      <Container size="default">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-(--ink) tracking-tight">
              My Reported Issues
            </h1>
            <p className="mt-1 text-sm text-(--ink-soft)">
              Track disputes, vehicle mismatch reports, and resolution updates.
            </p>
          </div>

          {/* Status filter pill tabs */}
          <div className="flex flex-wrap gap-1 rounded-full bg-(--surface) p-1 text-xs">
            {["all", "open", "under_review", "resolved", "dismissed"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-full px-4 py-2 font-semibold capitalize transition-all ${
                  statusFilter === s
                    ? "bg-white text-(--ink) shadow-2xs"
                    : "text-(--ink-soft) hover:text-(--ink)"
                }`}
              >
                {s === "all" ? "All" : s.replace("_", " ")}
              </button>
            ))}
          </div>
        </header>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-[20px]" />
            <Skeleton className="h-24 w-full rounded-[20px]" />
            <Skeleton className="h-24 w-full rounded-[20px]" />
          </div>
        ) : isError ? (
          <ErrorState
            title="Failed to load issues"
            message={error instanceof Error ? error.message : "Unable to retrieve your issues."}
            onRetry={() => refetch()}
          />
        ) : issues.length === 0 ? (
          <EmptyState
            title="No issues found"
            description="You have no reported issues. If something does not match during vehicle pickup, you can report it directly from your booking details."
            actionLabel="View My Bookings"
            onAction={() => {
              router.push("/bookings");
            }}
          />
        ) : (
          <div className="space-y-3">
            {issues.map((issue) => {
              const statusMeta = ISSUE_STATUS_CONFIG[issue.status] || {
                label: issue.status,
                tone: "neutral" as const,
              };
              const typeLabel = ISSUE_TYPE_LABELS[issue.type] || issue.type;

              return (
                <Link
                  key={issue._id}
                  href={`/issues/${issue._id}`}
                  className="flex flex-col gap-3 rounded-[20px] bg-(--surface) p-5 sm:p-6 border-0 shadow-none hover:bg-(--surface-dark)/50 transition-colors sm:flex-row sm:items-center sm:justify-between group"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-(--ink) group-hover:text-(--brand) transition-colors">
                        {typeLabel}
                      </span>
                      <span className="text-(--ink-soft) text-xs">•</span>
                      <span className="font-mono text-xs font-bold text-(--brand)">
                        Booking {issue.booking?.bookingCode || "Booking"}
                      </span>
                    </div>

                    <p className="text-xs text-(--ink-soft) line-clamp-2 max-w-xl leading-relaxed">
                      {issue.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 sm:self-center">
                    <span className="text-xs font-medium text-(--ink-soft)">
                      {formatDate(issue.createdAt)}
                    </span>
                    <Badge tone={statusMeta.tone}>
                      {statusMeta.label}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-(--ink-soft) group-hover:text-(--ink) transition-colors hidden sm:block" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}
