"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { StatusBadge } from "@/components/common/status-badge";
import { useUrlState } from "@/hooks/use-url-state";
import { getVerifications } from "@/lib/api/verifications";
import { getDestinations } from "@/lib/api/destinations";
import { VERIFICATION_STATUS_META } from "@/lib/constants";
import { formatDateOnly, formatWaitingFor } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { VerificationQueueItem } from "@/types/verifications";

function getDestinationLabel(item: VerificationQueueItem): string {
  if (item.destination && typeof item.destination === "object") {
    return item.destination.name;
  }
  if (item.individualArea?.city) {
    return item.individualArea.city;
  }
  return "Not set";
}

export function VerificationsClient() {
  const { page, pageSize, getParam } = useUrlState({ defaultPageSize: 20 });

  const statusParam = getParam("status") || "pending";
  const typeParam = getParam("type") || "all";
  const destinationParam = getParam("destination") || "all";
  const searchParam = getParam("search");

  const destinationsQuery = useQuery({
    queryKey: queryKeys.destinations.all,
    queryFn: getDestinations,
    staleTime: 5 * 60 * 1000,
  });

  const verificationsQuery = useQuery({
    queryKey: queryKeys.verifications.list({
      page,
      limit: pageSize,
      status: statusParam,
      type: typeParam,
      destination: destinationParam,
      search: searchParam,
    }),
    queryFn: () =>
      getVerifications({
        page,
        limit: pageSize,
        status: statusParam,
        type: typeParam,
        destination: destinationParam,
        search: searchParam || undefined,
      }),
    refetchInterval: 60_000,
  });

  const sortedItems = React.useMemo(() => {
    const items = [...(verificationsQuery.data?.items || [])];
    return items.sort((a, b) => {
      const aTime = new Date(a.submittedAt || a.createdAt).getTime();
      const bTime = new Date(b.submittedAt || b.createdAt).getTime();
      return aTime - bTime;
    });
  }, [verificationsQuery.data?.items]);

  const columns: ColumnDef<VerificationQueueItem, unknown>[] = [
    {
      id: "owner",
      header: "Owner",
      cell: ({ row }) => {
        const item = row.original;
        const primary =
          item.publisherType === "agent" && item.businessName
            ? item.businessName
            : item.user?.fullName || "Owner";
        return (
          <div className="flex flex-col">
            <span className="font-medium text-sm">{primary}</span>
            {item.publisherType === "agent" && item.businessName && (
              <span className="text-xs text-muted-foreground">
                {item.user?.fullName}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => (
        <span className="capitalize text-xs font-medium">
          {row.original.publisherType}
        </span>
      ),
    },
    {
      id: "destination",
      header: "City / Destination",
      cell: ({ row }) => (
        <span className="text-xs">{getDestinationLabel(row.original)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge
          domain="verification"
          status={row.original.verificationStatus}
        />
      ),
    },
    {
      id: "submittedAt",
      header: "Submitted",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateOnly(row.original.submittedAt || row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "waiting",
      header: "Waiting",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatWaitingFor(row.original.submittedAt || row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "documents",
      header: "Documents",
      cell: ({ row }) => (
        <span className="text-xs">{row.original.documents?.length ?? 0}</span>
      ),
    },
    {
      id: "callDone",
      header: "Call done",
      cell: ({ row }) => {
        const done = Boolean(
          row.original.verificationCall?.done ??
            row.original.verificationCall?.callCompleted
        );
        return (
          <span className="text-xs font-medium">{done ? "Yes" : "No"}</span>
        );
      },
    },
  ];

  const destinationOptions = (destinationsQuery.data || []).map((d) => ({
    label: d.name,
    value: d._id,
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Verification queue
        </h1>
        <p className="text-sm text-muted-foreground">
          Review owner identity, documents, and verification calls before approval.
        </p>
      </div>

      <FilterBar
        searchPlaceholder="Search by name, email or phone"
        selects={[
          {
            key: "status",
            label: "Status: Waiting for review",
            options: [
              { label: "All statuses", value: "all" },
              ...Object.entries(VERIFICATION_STATUS_META).map(
                ([value, meta]) => ({
                  label: meta.label,
                  value,
                })
              ),
            ],
          },
          {
            key: "type",
            label: "All owner types",
            options: [
              { label: "Agent", value: "agent" },
              { label: "Individual", value: "individual" },
            ],
          },
          {
            key: "destination",
            label: "All destinations",
            options: destinationOptions,
          },
        ]}
      />

      <DataTable
        columns={columns}
        data={sortedItems}
        totalItems={verificationsQuery.data?.totalItems || 0}
        isLoading={verificationsQuery.isLoading}
        isError={verificationsQuery.isError}
        onRetry={() => void verificationsQuery.refetch()}
        getRowHref={(item) => `/verifications/${item.user?._id || item._id}`}
        emptyTitle="No verifications found"
        emptyDescription="No owners match the current filters."
      />
    </div>
  );
}
