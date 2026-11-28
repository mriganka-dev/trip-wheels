"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Bike, Car } from "lucide-react";
import { DataTable } from "@/components/common/data-table";
import { FilterBar } from "@/components/common/filter-bar";
import { StatusBadge } from "@/components/common/status-badge";
import { useUrlState } from "@/hooks/use-url-state";
import { getAdminVehicles } from "@/lib/api/vehicles";
import { getDestinations } from "@/lib/api/destinations";
import { VEHICLE_STATUS_META } from "@/lib/constants";
import { formatDateOnly, formatWaitingFor } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { AdminVehicleItem } from "@/types/vehicles";

export function VehiclesClient() {
  const { page, pageSize, getParam } = useUrlState({ defaultPageSize: 20 });

  const statusParam = getParam("status") || "pending_review";
  const typeParam = getParam("type") || "all";
  const destinationParam = getParam("destination") || "all";
  const ownerTypeParam = getParam("ownerType") || "";
  const searchParam = getParam("search");

  const destinationsQuery = useQuery({
    queryKey: queryKeys.destinations.all,
    queryFn: getDestinations,
    staleTime: 5 * 60 * 1000,
  });

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.list({
      page,
      limit: pageSize,
      status: statusParam,
      type: typeParam,
      destination: destinationParam,
      search: searchParam,
    }),
    queryFn: () =>
      getAdminVehicles({
        page,
        limit: pageSize,
        status: statusParam,
        type: typeParam,
        destination: destinationParam,
        search: searchParam || undefined,
      }),
    refetchInterval: 60_000,
  });

  const filteredItems = React.useMemo(() => {
    const items = vehiclesQuery.data?.items || [];
    if (!ownerTypeParam) return items;
    return items.filter((v) => v.publisher?.role === ownerTypeParam);
  }, [ownerTypeParam, vehiclesQuery.data?.items]);

  const columns: ColumnDef<AdminVehicleItem, unknown>[] = [
    {
      id: "vehicle",
      header: "Vehicle",
      cell: ({ row }) => {
        const v = row.original;
        const thumb = v.images?.[0]?.url;
        return (
          <div className="flex items-center gap-3">
            {thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumb}
                alt={`${v.brand} ${v.model}`}
                className="h-10 w-14 rounded-md object-cover border border-border shrink-0"
              />
            ) : (
              <div className="h-10 w-14 rounded-md border border-border bg-muted flex items-center justify-center shrink-0">
                {v.type === "bike" ? (
                  <Bike className="size-4 text-muted-foreground" />
                ) : (
                  <Car className="size-4 text-muted-foreground" />
                )}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-medium text-sm">
                {v.brand} {v.model}
              </span>
              <span className="text-xs text-muted-foreground capitalize">
                {v.type}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      id: "registration",
      header: "Registration",
      cell: ({ row }) => (
        <span className="font-mono text-xs">
          {row.original.registrationNumber || "Not provided"}
        </span>
      ),
    },
    {
      id: "owner",
      header: "Owner",
      cell: ({ row }) => {
        const pub = row.original.publisher;
        return (
          <div className="flex flex-col">
            <span className="text-xs font-medium">
              {pub?.fullName || "Unknown"}
            </span>
            {pub?.role && (
              <span className="text-[11px] text-muted-foreground capitalize">
                {pub.role}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "destination",
      header: "Destination",
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.destination?.name || "Not set"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge domain="vehicle" status={row.original.status} />
      ),
    },
    {
      id: "submitted",
      header: "Submitted",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateOnly(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "waiting",
      header: "Waiting",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatWaitingFor(row.original.createdAt)}
        </span>
      ),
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
          Vehicle review queue
        </h1>
        <p className="text-sm text-muted-foreground">
          Inspect vehicle photos, registration, RC, and insurance before listing.
        </p>
      </div>

      <FilterBar
        searchPlaceholder="Search by registration, owner or model"
        selects={[
          {
            key: "status",
            label: "Status: Waiting for review",
            options: [
              { label: "All statuses", value: "all" },
              ...Object.entries(VEHICLE_STATUS_META).map(([value, meta]) => ({
                label: meta.label,
                value,
              })),
            ],
          },
          {
            key: "type",
            label: "All vehicle types",
            options: [
              { label: "Car", value: "car" },
              { label: "Bike", value: "bike" },
            ],
          },
          {
            key: "ownerType",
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
        data={filteredItems}
        totalItems={
          ownerTypeParam
            ? filteredItems.length
            : vehiclesQuery.data?.totalItems || 0
        }
        isLoading={vehiclesQuery.isLoading}
        isError={vehiclesQuery.isError}
        onRetry={() => void vehiclesQuery.refetch()}
        getRowHref={(v) => `/vehicles/${v._id}`}
        emptyTitle="No vehicles found"
        emptyDescription="No vehicles match the current filters."
      />
    </div>
  );
}
