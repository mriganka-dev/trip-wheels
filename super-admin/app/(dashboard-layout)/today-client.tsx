"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/components/common/stat-card";
import { StatusBadge } from "@/components/common/status-badge";
import { ErrorState, PhoneLink } from "@/components/common/detail-helpers";
import { getDashboard } from "@/lib/api/dashboard";
import { getAdminTasks } from "@/lib/api/tasks";
import { getVerifications } from "@/lib/api/verifications";
import { getAdminVehicles } from "@/lib/api/vehicles";
import { getAdminIssues } from "@/lib/api/issues";
import { queryKeys } from "@/lib/query-keys";
import { ISSUE_TYPE_LABELS, TASK_TYPE_LABELS } from "@/lib/constants";
import { formatDateOnly, formatWaitingFor } from "@/lib/format";
import type { TaskBooking } from "@/types/tasks";

function formatRefreshTime(timestamp: number): string {
  if (!timestamp) return "Just now";
  return new Date(timestamp).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getBookingCode(booking: string | TaskBooking | null): {
  id: string | null;
  code: string;
} {
  if (!booking) return { id: null, code: "Not linked" };
  if (typeof booking === "string") return { id: booking, code: booking.slice(-6) };
  return {
    id: booking._id,
    code: booking.bookingCode || booking._id.slice(-6),
  };
}

function QueueCardHeader({
  title,
  href,
}: {
  title: string;
  href: string;
}) {
  return (
    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
      <CardTitle className="text-base">{title}</CardTitle>
      <Link
        href={href}
        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline shrink-0"
      >
        See all
        <ArrowRight className="size-3" />
      </Link>
    </CardHeader>
  );
}

export function TodayClient() {
  const router = useRouter();

  const dashboardQuery = useQuery({
    queryKey: queryKeys.dashboard.overview,
    queryFn: getDashboard,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const tasksQuery = useQuery({
    queryKey: queryKeys.tasks.list({ status: "open", limit: 15 }),
    queryFn: () => getAdminTasks({ status: "open", limit: 15 }),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const verificationsQuery = useQuery({
    queryKey: queryKeys.verifications.list({ status: "pending", limit: 5 }),
    queryFn: () => getVerifications({ status: "pending", limit: 5 }),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.vehicles.list({ status: "pending_review", limit: 5 }),
    queryFn: () => getAdminVehicles({ status: "pending_review", limit: 5 }),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const issuesQuery = useQuery({
    queryKey: queryKeys.issues.list({ status: "open", limit: 5 }),
    queryFn: () => getAdminIssues({ status: "open", limit: 5 }),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const handleRefreshAll = () => {
    void dashboardQuery.refetch();
    void tasksQuery.refetch();
    void verificationsQuery.refetch();
    void vehiclesQuery.refetch();
    void issuesQuery.refetch();
  };

  const counts = dashboardQuery.data;
  const callTasks = (tasksQuery.data?.items || [])
    .filter((t) => t.type.startsWith("call_"))
    .slice(0, 5);

  const verifications = [...(verificationsQuery.data?.items || [])]
    .sort((a, b) => {
      const aTime = new Date(a.submittedAt || a.createdAt).getTime();
      const bTime = new Date(b.submittedAt || b.createdAt).getTime();
      return aTime - bTime;
    })
    .slice(0, 5);

  const vehicles = (vehiclesQuery.data?.items || []).slice(0, 5);
  const issues = (issuesQuery.data?.items || []).slice(0, 5);

  const oldestVerificationContext =
    verifications.length > 0
      ? `Oldest waiting ${formatWaitingFor(
          verifications[0].submittedAt || verifications[0].createdAt
        )}`
      : undefined;

  const oldestVehicleContext =
    vehicles.length > 0
      ? `Oldest waiting ${formatWaitingFor(vehicles[0].createdAt)}`
      : undefined;

  const oldestIssueContext =
    issues.length > 0
      ? `Oldest open ${formatWaitingFor(issues[0].createdAt)}`
      : undefined;

  const allOpenTasks = tasksQuery.data?.items || [];
  const oldestTaskContext =
    allOpenTasks.length > 0
      ? `Oldest open ${formatWaitingFor(allOpenTasks[0].createdAt)}`
      : undefined;

  const isRefreshing =
    dashboardQuery.isFetching ||
    tasksQuery.isFetching ||
    verificationsQuery.isFetching ||
    vehiclesQuery.isFetching ||
    issuesQuery.isFetching;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Today</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatDateOnly(new Date())} | Last refreshed{" "}
            {formatRefreshTime(dashboardQuery.dataUpdatedAt)}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefreshAll}
          disabled={isRefreshing}
          className="cursor-pointer self-start"
        >
          <RefreshCw
            className={`size-3.5 mr-1.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {dashboardQuery.isError ? (
        <ErrorState
          message="Unable to load dashboard summary."
          onRetry={() => void dashboardQuery.refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Waiting for verification"
            value={counts?.pendingVerifications ?? 0}
            context={oldestVerificationContext}
            href="/verifications?status=pending"
            isLoading={dashboardQuery.isLoading}
          />
          <StatCard
            label="Vehicles to review"
            value={counts?.pendingVehicles ?? 0}
            context={oldestVehicleContext}
            href="/vehicles?status=pending_review"
            isLoading={dashboardQuery.isLoading}
          />
          <StatCard
            label="Open issues"
            value={counts?.openIssues ?? 0}
            context={oldestIssueContext}
            href="/issues?status=open"
            isLoading={dashboardQuery.isLoading}
          />
          <StatCard
            label="Open tasks"
            value={counts?.openTasks ?? 0}
            context={oldestTaskContext}
            href="/tasks?status=open"
            isLoading={dashboardQuery.isLoading}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <Card className="lg:col-span-8">
          <QueueCardHeader title="Calls to make" href="/tasks?status=open" />
          <CardContent className="p-0">
            {tasksQuery.isLoading ? (
              <div className="p-4 space-y-2.5">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : callTasks.length === 0 ? (
              <p className="px-6 pb-6 text-xs text-muted-foreground">
                Nothing waiting.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Owner</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Booking</TableHead>
                      <TableHead>Waiting</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {callTasks.map((task) => {
                      const booking = getBookingCode(task.booking);
                      return (
                        <TableRow
                          key={task._id}
                          onClick={() => router.push("/tasks")}
                          className="cursor-pointer hover:bg-muted/50"
                        >
                          <TableCell className="font-medium whitespace-nowrap">
                            {task.publisher?.fullName || "Unknown owner"}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <PhoneLink phone={task.publisher?.phone} />
                          </TableCell>
                          <TableCell className="max-w-[220px] truncate">
                            {TASK_TYPE_LABELS[task.type] || task.type}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {booking.id ? (
                              <Link
                                href={`/bookings/${booking.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="font-mono text-xs text-primary hover:underline"
                              >
                                {booking.code}
                              </Link>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {booking.code}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatWaitingFor(task.createdAt)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <QueueCardHeader
            title="Bookings at risk in the next 24 hours"
            href="/bookings"
          />
          <CardContent className="space-y-3">
            {dashboardQuery.isLoading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : (
              <div className="divide-y divide-border">
                <Link
                  href="/bookings?status=requested"
                  className="flex items-center justify-between py-2.5 text-sm hover:text-primary"
                >
                  <span className="text-muted-foreground">
                    Requests awaiting reply
                  </span>
                  <span className="font-semibold">
                    {counts?.requestsAwaitingResponse ?? 0}
                  </span>
                </Link>
                <Link
                  href="/bookings?status=confirmed"
                  className="flex items-center justify-between py-2.5 text-sm hover:text-primary"
                >
                  <span className="text-muted-foreground">
                    Vehicles not yet confirmed
                  </span>
                  <span className="font-semibold">
                    {counts?.unconfirmedVehicles24h ?? 0}
                  </span>
                </Link>
                <Link
                  href="/bookings?status=confirmed"
                  className="flex items-center justify-between py-2.5 text-sm hover:text-primary"
                >
                  <span className="text-muted-foreground">
                    Upcoming pickups (24h)
                  </span>
                  <span className="font-semibold">
                    {counts?.upcomingPickups24h ?? 0}
                  </span>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <Card>
          <QueueCardHeader
            title="Verifications waiting"
            href="/verifications?status=pending"
          />
          <CardContent className="p-0">
            {verificationsQuery.isLoading ? (
              <div className="p-4 space-y-2.5">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : verifications.length === 0 ? (
              <p className="px-6 pb-6 text-xs text-muted-foreground">
                Nothing waiting.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Waiting</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {verifications.map((item) => (
                    <TableRow
                      key={item._id}
                      onClick={() =>
                        router.push(`/verifications/${item.user?._id || item._id}`)
                      }
                      className="cursor-pointer hover:bg-muted/50"
                    >
                      <TableCell className="font-medium truncate max-w-[140px]">
                        {item.businessName || item.user?.fullName || "Owner"}
                      </TableCell>
                      <TableCell className="capitalize text-xs">
                        {item.publisherType}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatWaitingFor(item.submittedAt || item.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <QueueCardHeader
            title="Vehicles waiting for review"
            href="/vehicles?status=pending_review"
          />
          <CardContent className="p-0">
            {vehiclesQuery.isLoading ? (
              <div className="p-4 space-y-2.5">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : vehicles.length === 0 ? (
              <p className="px-6 pb-6 text-xs text-muted-foreground">
                Nothing waiting.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Waiting</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vehicles.map((v) => (
                    <TableRow
                      key={v._id}
                      onClick={() => router.push(`/vehicles/${v._id}`)}
                      className="cursor-pointer hover:bg-muted/50"
                    >
                      <TableCell className="font-medium truncate max-w-[140px]">
                        {v.brand} {v.model}
                      </TableCell>
                      <TableCell className="text-xs truncate max-w-[110px]">
                        {v.publisher?.fullName || "Owner"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatWaitingFor(v.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <QueueCardHeader title="Open issues" href="/issues?status=open" />
          <CardContent className="p-0">
            {issuesQuery.isLoading ? (
              <div className="p-4 space-y-2.5">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : issues.length === 0 ? (
              <p className="px-6 pb-6 text-xs text-muted-foreground">
                Nothing waiting.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Booking</TableHead>
                    <TableHead>Severity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {issues.map((issue) => (
                    <TableRow
                      key={issue._id}
                      onClick={() => router.push(`/issues/${issue._id}`)}
                      className="cursor-pointer hover:bg-muted/50"
                    >
                      <TableCell className="font-medium truncate max-w-[140px]">
                        {ISSUE_TYPE_LABELS[issue.type] || issue.type}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        {issue.booking?.bookingCode || "N/A"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge domain="severity" status={issue.severity} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
