"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { StatusBadge } from "@/components/common/status-badge";
import { useUrlState } from "@/hooks/use-url-state";
import { getAdminBookings } from "@/lib/api/bookings";
import { getDestinations } from "@/lib/api/destinations";
import { BOOKING_STATUS_META } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { BookingDetail } from "@/types/bookings";

export function BookingsClient() {
  const { page, pageSize, sort, getParam, getArrayParam, updateParams } =
    useUrlState({ defaultPageSize: 20 });

  const statusArray = getArrayParam("status");
  const destinationId = getParam("destinationId") || "all";
  const fromParam = getParam("from");
  const toParam = getParam("to");
  const searchParam = getParam("search");
  const needsAttention = getParam("needsAttention") === "true";

  const destinationsQuery = useQuery({
    queryKey: queryKeys.destinations.all,
    queryFn: getDestinations,
    staleTime: 5 * 60 * 1000,
  });

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.list({
      page,
      limit: pageSize,
      status: statusArray.join(","),
      destinationId,
      from: fromParam,
      to: toParam,
      search: searchParam,
      needsAttention,
      sort,
    }),
    queryFn: () =>
      getAdminBookings({
        page,
        limit: pageSize,
        status: statusArray.length === 1 ? statusArray[0] : undefined,
        destinationId,
        from: fromParam || undefined,
        to: toParam || undefined,
        search: searchParam || undefined,
        needsAttention: needsAttention || undefined,
      }),
    refetchInterval: 60_000,
  });

  const filteredItems = React.useMemo(() => {
    let items = [...(bookingsQuery.data?.items || [])];

    if (statusArray.length > 1) {
      const set = new Set(statusArray);
      items = items.filter((b) => set.has(b.status));
    }

    if (needsAttention) {
      items = items.filter(
        (b) =>
          b.hasOpenIssue ||
          b.isOverdue ||
          Boolean(b.vehicleConfirmation?.missedAt) ||
          b.status === "requested"
      );
    }

    if (searchParam) {
      const q = searchParam.toLowerCase();
      items = items.filter(
        (b) =>
          b.bookingCode.toLowerCase().includes(q) ||
          (b.customer?.fullName || "").toLowerCase().includes(q) ||
          (b.publisher?.fullName || "").toLowerCase().includes(q) ||
          (b.vehicle?.registrationNumber || "").toLowerCase().includes(q) ||
          (b.assignedVehicle?.registrationNumber || "").toLowerCase().includes(q)
      );
    }

    if (sort === "startAt:asc") {
      items.sort(
        (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
      );
    } else if (sort === "startAt:desc") {
      items.sort(
        (a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime()
      );
    } else if (sort === "createdAt:asc") {
      items.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    } else if (sort === "createdAt:desc") {
      items.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return items;
  }, [bookingsQuery.data?.items, needsAttention, searchParam, sort, statusArray]);

  const columns: ColumnDef<BookingDetail, unknown>[] = [
    {
      id: "bookingCode",
      header: "Booking code",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold">
          {row.original.bookingCode}
        </span>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      cell: ({ row }) => (
        <span className="text-xs font-medium">
          {row.original.customer?.fullName || "Unknown"}
        </span>
      ),
    },
    {
      id: "owner",
      header: "Owner",
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.publisher?.fullName || "Unknown"}
        </span>
      ),
    },
    {
      id: "vehicle",
      header: "Vehicle",
      cell: ({ row }) => {
        const v = row.original.assignedVehicle || row.original.vehicle;
        if (!v) return <span className="text-xs text-muted-foreground">N/A</span>;
        return (
          <div className="flex flex-col">
            <span className="text-xs font-medium">
              {v.brand} {v.model}
            </span>
            {v.registrationNumber && (
              <span className="font-mono text-[11px] text-muted-foreground">
                {v.registrationNumber}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "destination",
      header: "Destination",
      cell: ({ row }) => {
        const dest = row.original.vehicle?.destination;
        const label =
          dest && typeof dest === "object" ? dest.name : "Not set";
        return <span className="text-xs">{label}</span>;
      },
    },
    {
      id: "startAt",
      header: "Pickup & return",
      cell: ({ row }) => (
        <div className="flex flex-col text-xs text-muted-foreground">
          <span>{formatDateTime(row.original.startAt)}</span>
          <span>to {formatDateTime(row.original.endAt)}</span>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge domain="booking" status={row.original.status} />
      ),
    },
    {
      id: "flags",
      header: "Flags",
      cell: ({ row }) => {
        const b = row.original;
        const flags: string[] = [];
        if (b.hasOpenIssue) flags.push("Open issue");
        if (b.isOverdue) flags.push("Overdue");
        if (b.vehicleConfirmation?.missedAt) flags.push("Confirmation missed");

        if (flags.length === 0) {
          return <span className="text-xs text-muted-foreground">None</span>;
        }
        return (
          <div className="flex flex-wrap gap-1">
            {flags.map((f) => (
              <Badge key={f} tone="negative" variant="outline" className="text-[10px]">
                {f}
              </Badge>
            ))}
          </div>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
          <p className="text-sm text-muted-foreground">
            Monitor booking requests, confirmations, handovers, and disputes.
          </p>
        </div>

        <Button
          variant={needsAttention ? "default" : "outline"}
          size="sm"
          onClick={() =>
            updateParams({ needsAttention: needsAttention ? null : "true" })
          }
          className="cursor-pointer self-start"
        >
          <AlertTriangle className="size-3.5 mr-1.5" />
          Needs attention
        </Button>
      </div>

      <FilterBar
        searchPlaceholder="Search by booking code, name or registration"
        multiSelects={[
          {
            key: "status",
            label: "Status",
            options: Object.entries(BOOKING_STATUS_META).map(
              ([value, meta]) => ({
                label: meta.label,
                value,
              })
            ),
          },
        ]}
        selects={[
          {
            key: "destinationId",
            label: "All destinations",
            options: destinationOptions,
          },
        ]}
        dateRange={{ label: "Pickup date range" }}
      />

      <DataTable
        columns={columns}
        data={filteredItems}
        totalItems={
          statusArray.length > 1 || needsAttention || searchParam
            ? filteredItems.length
            : bookingsQuery.data?.totalItems || 0
        }
        isLoading={bookingsQuery.isLoading}
        isError={bookingsQuery.isError}
        onRetry={() => void bookingsQuery.refetch()}
        getRowHref={(b) => `/bookings/${b._id}`}
        sortableColumnIds={["startAt", "createdAt"]}
        emptyTitle="No bookings found"
        emptyDescription="No bookings match the current filters."
      />
    </div>
  );
}
