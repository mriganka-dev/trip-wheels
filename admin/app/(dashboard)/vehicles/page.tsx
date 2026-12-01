"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { getMyVehicles } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "approved", label: "Live" },
  { id: "pending", label: "In review" },
  { id: "draft", label: "Draft" },
  { id: "paused", label: "Paused" },
  { id: "other", label: "Other" },
] as const;

function getVehicleStatusTone(status: string): "primary" | "neutral" | "warning" | "destructive" {
  if (status === "approved") return "primary";
  if (status === "pending") return "warning";
  if (status === "rejected" || status === "suspended") return "destructive";
  return "neutral";
}

export default function VehiclesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [tab, setTab] = useState<string>("all");
  const isIndividual = user?.role === "individual";

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.list({}),
    queryFn: () => getMyVehicles({ limit: 50 }),
  });

  if (vehiclesQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const allVehicles = vehiclesQuery.data?.items ?? [];
  const filtered = allVehicles.filter((v) => {
    if (tab === "all") return true;
    if (tab === "other") {
      return !["approved", "pending", "draft", "paused"].includes(v.status);
    }
    return v.status === tab;
  });

  const atIndividualLimit = isIndividual && allVehicles.length >= 2;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Your vehicles</h1>
          {isIndividual && (
            <p className="text-sm text-muted-foreground">
              You have {allVehicles.length} of 2 vehicles
            </p>
          )}
        </div>
        {atIndividualLimit ? (
          <p className="text-sm text-muted-foreground">
            Individuals can list up to 2 vehicles. To list more, register as an agent.
          </p>
        ) : (
          <Button render={<Link href="/vehicles/new" />}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add a vehicle
          </Button>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {STATUS_TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-sm text-muted-foreground">
          You have not added any vehicles yet. Add your first vehicle to start receiving requests.
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Registration number</TableHead>
                <TableHead>Price per day</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Destination</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((v) => (
                <TableRow
                  key={v._id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/vehicles/${v._id}`)}
                >
                  <TableCell>
                    {v.images?.[0]?.url ? (
                      <img
                        src={v.images[0].url}
                        alt={`${v.brand} ${v.model}`}
                        className="h-10 w-14 rounded object-cover border"
                      />
                    ) : (
                      <div className="flex h-10 w-14 items-center justify-center rounded border bg-muted text-xs text-muted-foreground">
                        {v.brand.slice(0, 3)}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    {v.brand} {v.model}
                  </TableCell>
                  <TableCell className="capitalize">{v.type}</TableCell>
                  <TableCell>{v.registrationNumber ?? "-"}</TableCell>
                  <TableCell>{v.pricePerDay}</TableCell>
                  <TableCell>
                    <StatusBadge
                      label={v.status}
                      tone={getVehicleStatusTone(v.status)}
                    />
                  </TableCell>
                  <TableCell>
                    {typeof v.destination === "string"
                      ? v.destination
                      : v.destination?.name ?? "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
