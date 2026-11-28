"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { StatusBadge } from "@/components/common/status-badge";
import { useUrlState } from "@/hooks/use-url-state";
import { getAdminIssues } from "@/lib/api/issues";
import {
  ISSUE_STATUS_META,
  ISSUE_TYPE_LABELS,
  SEVERITY_META,
} from "@/lib/constants";
import { formatDateTime, formatWaitingFor } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { AdminIssueItem } from "@/types/issues";

const SEVERITY_WEIGHT: Record<string, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function IssuesClient() {
  const { page, pageSize, getParam } = useUrlState({ defaultPageSize: 20 });

  const statusParam = getParam("status") || "open";
  const typeParam = getParam("type") || "all";
  const severityParam = getParam("severity") || "all";
  const fromParam = getParam("from");
  const toParam = getParam("to");
  const searchParam = getParam("search");

  const issuesQuery = useQuery({
    queryKey: queryKeys.issues.list({
      page,
      limit: pageSize,
      status: statusParam,
      type: typeParam,
      severity: severityParam,
      from: fromParam,
      to: toParam,
      search: searchParam,
    }),
    queryFn: () =>
      getAdminIssues({
        page,
        limit: pageSize,
        status: statusParam,
        type: typeParam,
        severity: severityParam,
        from: fromParam || undefined,
        to: toParam || undefined,
        search: searchParam || undefined,
      }),
    refetchInterval: 60_000,
  });

  const sortedItems = React.useMemo(() => {
    const items = [...(issuesQuery.data?.items || [])];
    return items.sort((a, b) => {
      const sevDiff =
        (SEVERITY_WEIGHT[b.severity] || 0) -
        (SEVERITY_WEIGHT[a.severity] || 0);
      if (sevDiff !== 0) return sevDiff;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [issuesQuery.data?.items]);

  const columns: ColumnDef<AdminIssueItem, unknown>[] = [
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => (
        <span className="font-medium text-sm">
          {ISSUE_TYPE_LABELS[row.original.type] || row.original.type}
        </span>
      ),
    },
    {
      id: "bookingCode",
      header: "Booking",
      cell: ({ row }) => {
        const b = row.original.booking;
        if (!b) return <span className="text-xs text-muted-foreground">N/A</span>;
        return (
          <Link
            href={`/bookings/${b._id}`}
            onClick={(e) => e.stopPropagation()}
            className="font-mono text-xs text-primary hover:underline"
          >
            {b.bookingCode || b._id.slice(-6)}
          </Link>
        );
      },
    },
    {
      id: "raisedBy",
      header: "Raised by",
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.raisedBy?.fullName || "Unknown"}
        </span>
      ),
    },
    {
      id: "raisedAgainst",
      header: "Raised against",
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.raisedAgainst?.fullName || "Unknown"}
        </span>
      ),
    },
    {
      id: "severity",
      header: "Severity",
      cell: ({ row }) => (
        <StatusBadge domain="severity" status={row.original.severity} />
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge domain="issue" status={row.original.status} />
      ),
    },
    {
      id: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "timeOpen",
      header: "Time open",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatWaitingFor(row.original.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Issues</h1>
        <p className="text-sm text-muted-foreground">
          Investigate disputes, review evidence, and record resolution outcomes.
        </p>
      </div>

      <FilterBar
        searchPlaceholder="Search by booking code, user or description"
        selects={[
          {
            key: "status",
            label: "Status: Open",
            options: [
              { label: "All statuses", value: "all" },
              ...Object.entries(ISSUE_STATUS_META).map(([value, meta]) => ({
                label: meta.label,
                value,
              })),
            ],
          },
          {
            key: "type",
            label: "All issue types",
            options: Object.entries(ISSUE_TYPE_LABELS).map(([value, label]) => ({
              label,
              value,
            })),
          },
          {
            key: "severity",
            label: "All severities",
            options: Object.entries(SEVERITY_META).map(([value, meta]) => ({
              label: meta.label,
              value,
            })),
          },
        ]}
        dateRange={{ label: "Created date range" }}
      />

      <DataTable
        columns={columns}
        data={sortedItems}
        totalItems={issuesQuery.data?.totalItems || 0}
        isLoading={issuesQuery.isLoading}
        isError={issuesQuery.isError}
        onRetry={() => void issuesQuery.refetch()}
        getRowHref={(issue) => `/issues/${issue._id}`}
        emptyTitle="No issues found"
        emptyDescription="No issues match the current filters."
      />
    </div>
  );
}
