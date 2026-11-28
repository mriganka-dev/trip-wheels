"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EmptyState,
  ErrorState,
  PhoneLink,
} from "@/components/common/detail-helpers";
import { StatusBadge } from "@/components/common/status-badge";
import {
  getIndividualMisclassificationWatchlist,
  getInsuranceExpiryWatchlist,
} from "@/lib/api/users";
import { formatDateOnly } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { InsuranceExpiryItem } from "@/types/users";

function InsuranceGroup({
  title,
  items,
}: {
  title: string;
  items: InsuranceExpiryItem[];
}) {
  if (items.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">
          {title} ({items.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vehicle</TableHead>
              <TableHead>Registration</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Expiry date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((v) => (
              <TableRow key={v._id}>
                <TableCell>
                  <Link
                    href={`/vehicles/${v._id}`}
                    className="font-medium text-sm text-primary hover:underline"
                  >
                    {v.brand} {v.model}
                  </Link>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {v.registrationNumber}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col text-xs">
                    <span className="font-medium">
                      {v.publisher?.fullName || "Unknown"}
                    </span>
                    <PhoneLink phone={v.publisher?.phone} />
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDateOnly(v.insuranceExpiresAt)}
                </TableCell>
                <TableCell>
                  <StatusBadge domain="vehicle" status={v.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function WatchlistsClient() {
  const misclassificationQuery = useQuery({
    queryKey: queryKeys.watchlists.misclassification,
    queryFn: getIndividualMisclassificationWatchlist,
  });

  const insuranceQuery = useQuery({
    queryKey: queryKeys.watchlists.insuranceExpiry,
    queryFn: getInsuranceExpiryWatchlist,
  });

  const misItems = misclassificationQuery.data || [];
  const insItems = insuranceQuery.data || [];

  const expired = insItems.filter((i) => i.isExpired || i.daysRemaining <= 0);
  const within1Day = insItems.filter(
    (i) => !i.isExpired && i.daysRemaining === 1
  );
  const within7Days = insItems.filter(
    (i) => !i.isExpired && i.daysRemaining > 1 && i.daysRemaining <= 7
  );
  const within30Days = insItems.filter(
    (i) => !i.isExpired && i.daysRemaining > 7 && i.daysRemaining <= 30
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Watchlists</h1>
        <p className="text-sm text-muted-foreground">
          Monitor individual owner limits and upcoming vehicle insurance expiries.
        </p>
      </div>

      <Tabs defaultValue="misclassification" className="space-y-4">
        <TabsList>
          <TabsTrigger value="misclassification">
            Individuals acting like agents ({misItems.length})
          </TabsTrigger>
          <TabsTrigger value="insurance">
            Insurance expiry ({insItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="misclassification">
          {misclassificationQuery.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : misclassificationQuery.isError ? (
            <ErrorState
              message="Unable to load misclassification watchlist."
              onRetry={() => void misclassificationQuery.refetch()}
            />
          ) : misItems.length === 0 ? (
            <EmptyState
              title="No flags"
              description="No individual owners are currently flagged."
            />
          ) : (
            <Card>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Owner</TableHead>
                      <TableHead>Vehicles</TableHead>
                      <TableHead>Trips (30d)</TableHead>
                      <TableHead>Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {misItems.map((item) => (
                      <TableRow key={item.profileId}>
                        <TableCell>
                          <Link
                            href={`/verifications/${item.publisher._id}`}
                            className="font-medium text-sm text-primary hover:underline"
                          >
                            {item.publisher.fullName}
                          </Link>
                        </TableCell>
                        <TableCell className="text-xs">
                          {item.vehicleCount}
                        </TableCell>
                        <TableCell className="text-xs">
                          {item.completedTrips30d}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {item.reasons.join("; ")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="insurance" className="space-y-4">
          {insuranceQuery.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : insuranceQuery.isError ? (
            <ErrorState
              message="Unable to load insurance expiry watchlist."
              onRetry={() => void insuranceQuery.refetch()}
            />
          ) : insItems.length === 0 ? (
            <EmptyState
              title="No expiring insurance"
              description="No vehicles have insurance expiring within 30 days."
            />
          ) : (
            <div className="space-y-4">
              <InsuranceGroup title="Expired" items={expired} />
              <InsuranceGroup title="Within 1 day" items={within1Day} />
              <InsuranceGroup title="Within 7 days" items={within7Days} />
              <InsuranceGroup title="Within 30 days" items={within30Days} />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
