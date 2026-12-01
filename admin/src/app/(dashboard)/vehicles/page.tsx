"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DataTableShell, type DataTableColumn } from "@/components/shared/data-table-shell";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { useUrlState } from "@/hooks/use-url-state";
import { getMyVehicles } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { INDIVIDUAL_MAX_VEHICLES } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import type { Vehicle } from "@/types/vehicle";

function getInsuranceWarning(expiresAt?: string | null): string | null {
  if (!expiresAt) return null;
  const diffDays = Math.ceil(
    (new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) return "Insurance expired";
  if (diffDays <= 7) return `Insurance expires in ${diffDays}d`;
  if (diffDays <= 30) return `Insurance expires in ${diffDays}d`;
  return null;
}

export default function VehiclesPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [urlState, setParams] = useUrlState({
    status: undefined as string | undefined,
    page: "1",
  });
  const [tab, setTab] = useState(urlState.status || "all");
  const page = Number(urlState.page || "1");

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.mine({ page, limit: 20 }),
    queryFn: () => getMyVehicles({ page, limit: 20 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const allVehicles = vehiclesQuery.data?.items ?? [];
  const totalItems = vehiclesQuery.data?.totalItems ?? 0;
  const isIndividual = user?.role === "individual";
  const atLimit = isIndividual && totalItems >= INDIVIDUAL_MAX_VEHICLES;

  const filteredVehicles = allVehicles.filter((v) => {
    if (tab === "all") return true;
    if (tab === "other") return v.status === "rejected" || v.status === "suspended";
    return v.status === tab;
  });

  const columns: DataTableColumn<Vehicle>[] = [
    {
      key: "photo",
      header: "Photo",
      cell: (v) =>
        v.images?.[0]?.url ? (
          <img
            src={v.images[0].url}
            alt={`${v.brand} ${v.model}`}
            className="h-10 w-14 rounded-md object-cover border border-border"
          />
        ) : (
          <div className="h-10 w-14 rounded-md bg-muted flex items-center justify-center text-[10px] font-medium text-muted-foreground px-1 text-center truncate">
            {v.brand}
          </div>
        ),
    },
    {
      key: "vehicle",
      header: "Vehicle",
      cell: (v) => {
        const insWarning = getInsuranceWarning(v.insurance?.expiresAt);
        return (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">
              {v.brand} {v.model}
            </span>
            {insWarning && (
              <Badge variant="destructive" className="w-fit mt-1 text-[10px] px-1.5 py-0">
                {insWarning}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: "type",
      header: "Type",
      cell: (v) => <span className="capitalize">{v.type}</span>,
    },
    {
      key: "registrationNumber",
      header: "Registration number",
      cell: (v) => v.registrationNumber || "-",
    },
    {
      key: "price",
      header: "Price per day",
      cell: (v) => formatCurrency(v.pricing?.perDay ?? 0),
    },
    {
      key: "status",
      header: "Status",
      cell: (v) => <StatusBadge kind="vehicle" status={v.status} />,
    },
    {
      key: "destination",
      header: "Destination",
      cell: (v) =>
        typeof v.destination === "string"
          ? v.destination
          : v.destination?.name ?? "-",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Your vehicles" />

      <Card>
        <CardHeader className="border-b border-border flex flex-row flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base">Your vehicles</CardTitle>
            {isIndividual && (
              <p className="text-xs text-muted-foreground">
                You have {totalItems} of {INDIVIDUAL_MAX_VEHICLES} vehicles
              </p>
            )}
          </div>

          {atLimit ? (
            <p className="text-xs text-muted-foreground max-w-xs text-right">
              Individuals can list up to 2 vehicles. To list more, register as an agent.
            </p>
          ) : (
            <Button
              nativeButton={false}
              render={<Link href="/vehicles/new" />}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Add a vehicle
            </Button>
          )}
        </CardHeader>

        <CardContent className="p-6 flex flex-col gap-4">
          <Tabs
            value={tab}
            onValueChange={(val) => {
              setTab(val);
              setParams({ status: val === "all" ? undefined : val, page: "1" });
            }}
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Live</TabsTrigger>
              <TabsTrigger value="pending_review">In review</TabsTrigger>
              <TabsTrigger value="draft">Draft</TabsTrigger>
              <TabsTrigger value="paused">Paused</TabsTrigger>
              <TabsTrigger value="other">Other</TabsTrigger>
            </TabsList>
          </Tabs>

          <DataTableShell
            columns={columns}
            data={filteredVehicles}
            rowKey={(v) => v._id}
            onRowClick={(v) => router.push(`/vehicles/${v._id}`)}
            isLoading={vehiclesQuery.isLoading}
            isError={vehiclesQuery.isError}
            onRetry={() => vehiclesQuery.refetch()}
            emptyMessage="You have not added any vehicles yet. Add your first vehicle to start receiving requests."
            page={page}
            limit={20}
            totalItems={totalItems}
            onPageChange={(nextPage) => setParams({ page: String(nextPage) })}
          />
        </CardContent>
      </Card>
    </div>
  );
}
