"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { DetailCard, DetailRow } from "@/components/common/detail-helpers";
import { useUrlState } from "@/hooks/use-url-state";
import { getAuditLogs } from "@/lib/api/system";
import { formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { AuditLogItem } from "@/types/system";

function getTargetHref(
  targetType: string,
  targetId?: string | number | null
): string | null {
  if (!targetId) return null;
  const id = String(targetId);
  switch (targetType) {
    case "User":
      return `/users/${id}`;
    case "Vehicle":
      return `/vehicles/${id}`;
    case "Booking":
      return `/bookings/${id}`;
    case "Issue":
      return `/issues/${id}`;
    case "PublisherProfile":
      return `/verifications/${id}`;
    default:
      return null;
  }
}

function formatRecordEntries(
  record?: Record<string, unknown> | null
): { key: string; value: string }[] {
  if (!record) return [];
  return Object.entries(record).map(([key, val]) => ({
    key,
    value:
      val === null || val === undefined
        ? "None"
        : typeof val === "object"
          ? JSON.stringify(val)
          : String(val),
  }));
}

export function AuditLogClient() {
  const { page, pageSize, getParam } = useUrlState({ defaultPageSize: 20 });

  const actorParam = getParam("actor");
  const actionParam = getParam("action") || "all";
  const targetTypeParam = getParam("targetType") || "all";
  const fromParam = getParam("from");
  const toParam = getParam("to");

  const [selectedItem, setSelectedItem] = React.useState<AuditLogItem | null>(
    null
  );

  const logsQuery = useQuery({
    queryKey: queryKeys.audit.list({
      page,
      limit: pageSize,
      actor: actorParam,
      action: actionParam,
      targetType: targetTypeParam,
      from: fromParam,
      to: toParam,
    }),
    queryFn: () =>
      getAuditLogs({
        page,
        limit: pageSize,
        actor: actorParam || undefined,
        action: actionParam,
        targetType: targetTypeParam,
        from: fromParam || undefined,
        to: toParam || undefined,
      }),
  });

  const columns: ColumnDef<AuditLogItem, unknown>[] = [
    {
      id: "time",
      header: "Time",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "who",
      header: "Who",
      cell: ({ row }) => {
        const actor = row.original.actor;
        if (typeof actor === "string") {
          return <span className="text-xs font-mono">{actor}</span>;
        }
        return (
          <div className="flex flex-col">
            <span className="text-xs font-medium">{actor.fullName}</span>
            <span className="text-[11px] text-muted-foreground capitalize">
              {actor.role}
            </span>
          </div>
        );
      },
    },
    {
      id: "action",
      header: "Action",
      cell: ({ row }) => (
        <span className="text-xs font-medium">
          {row.original.action.replace(/_/g, " ")}
        </span>
      ),
    },
    {
      id: "targetType",
      header: "Target type",
      cell: ({ row }) => (
        <span className="text-xs">{row.original.targetType}</span>
      ),
    },
    {
      id: "target",
      header: "Target",
      cell: ({ row }) => {
        const href = getTargetHref(
          row.original.targetType,
          row.original.targetId
        );
        if (!row.original.targetId) {
          return <span className="text-xs text-muted-foreground">None</span>;
        }
        if (href) {
          return (
            <Link
              href={href}
              onClick={(e) => e.stopPropagation()}
              className="font-mono text-xs text-primary hover:underline"
            >
              {String(row.original.targetId).slice(-8)}
            </Link>
          );
        }
        return (
          <span className="font-mono text-xs text-muted-foreground">
            {String(row.original.targetId).slice(-8)}
          </span>
        );
      },
    },
    {
      id: "details",
      header: "Details",
      cell: ({ row }) => (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedItem(row.original);
          }}
          className="cursor-pointer text-xs"
        >
          <Eye className="size-3.5 mr-1" />
          Details
        </Button>
      ),
    },
  ];

  const beforeEntries = formatRecordEntries(selectedItem?.before);
  const afterEntries = formatRecordEntries(selectedItem?.after);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit log</h1>
        <p className="text-sm text-muted-foreground">
          Read-only record of administrative actions and system changes.
        </p>
      </div>

      <FilterBar
        searchKey="actor"
        searchPlaceholder="Filter by actor ID"
        selects={[
          {
            key: "targetType",
            label: "All target types",
            options: [
              { label: "User", value: "User" },
              { label: "PublisherProfile", value: "PublisherProfile" },
              { label: "Vehicle", value: "Vehicle" },
              { label: "Booking", value: "Booking" },
              { label: "Issue", value: "Issue" },
              { label: "Destination", value: "Destination" },
              { label: "PlatformSettings", value: "PlatformSettings" },
            ],
          },
        ]}
        dateRange={{ label: "Date range" }}
      />

      <DataTable
        columns={columns}
        data={logsQuery.data?.items || []}
        totalItems={logsQuery.data?.totalItems || 0}
        isLoading={logsQuery.isLoading}
        isError={logsQuery.isError}
        onRetry={() => void logsQuery.refetch()}
        onRowClick={setSelectedItem}
        emptyTitle="No audit entries found"
        emptyDescription="No audit logs match the selected filters."
      />

      <Sheet
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Audit entry details</SheetTitle>
            <SheetDescription>
              {selectedItem
                ? `${selectedItem.action.replace(/_/g, " ")} at ${formatDateTime(
                    selectedItem.createdAt
                  )}`
                : ""}
            </SheetDescription>
          </SheetHeader>

          {selectedItem && (
            <div className="space-y-4 py-4">
              <DetailCard title="Before">
                {beforeEntries.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No prior values recorded.
                  </p>
                ) : (
                  beforeEntries.map((entry) => (
                    <DetailRow
                      key={`before-${entry.key}`}
                      label={entry.key}
                      value={entry.value}
                    />
                  ))
                )}
              </DetailCard>

              <DetailCard title="After">
                {afterEntries.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No updated values recorded.
                  </p>
                ) : (
                  afterEntries.map((entry) => (
                    <DetailRow
                      key={`after-${entry.key}`}
                      label={entry.key}
                      value={entry.value}
                    />
                  ))
                )}
              </DetailCard>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
