"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ChartCard } from "@/components/common/chart-card";
import { StatCard } from "@/components/common/stat-card";
import { ErrorState } from "@/components/common/detail-helpers";
import { useUrlState } from "@/hooks/use-url-state";
import {
  getAnalyticsDestinations,
  getAnalyticsOverview,
} from "@/lib/api/system";
import { getDestinations } from "@/lib/api/destinations";
import { formatPercentage } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";

function getDateRange(preset: string): { from: string; to: string } {
  const now = new Date();
  const to = now.toISOString();
  if (preset === "7d") {
    return {
      from: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      to,
    };
  }
  if (preset === "this_month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: start.toISOString(), to };
  }
  return {
    from: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    to,
  };
}

export function AnalyticsClient() {
  const { getParam, updateParams } = useUrlState();
  const preset = getParam("range") || "30d";
  const destinationId = getParam("destinationId") || "all";

  const { from, to } = React.useMemo(() => getDateRange(preset), [preset]);

  const destinationsQuery = useQuery({
    queryKey: queryKeys.destinations.all,
    queryFn: getDestinations,
    staleTime: 5 * 60 * 1000,
  });

  const overviewQuery = useQuery({
    queryKey: queryKeys.analytics.overview({ from, to, destinationId }),
    queryFn: () => getAnalyticsOverview({ from, to }),
  });

  const byDestQuery = useQuery({
    queryKey: queryKeys.analytics.destinations,
    queryFn: getAnalyticsDestinations,
  });

  const overview = overviewQuery.data;
  const destRows = React.useMemo(() => {
    const all = byDestQuery.data || [];
    if (destinationId === "all") return all;
    return all.filter((d) => d.destination._id === destinationId);
  }, [byDestQuery.data, destinationId]);

  const chartData = destRows.map((d) => ({
    name: d.destination.name,
    totalRequests: d.totalRequests,
    completedBookings: d.completedBookings,
  }));

  const overviewRows = overview
    ? [
        { label: "Requests created", value: String(overview.requestsCreated) },
        {
          label: "Acceptance rate",
          value: formatPercentage(overview.acceptanceRate),
        },
        {
          label: "Rejection rate",
          value: formatPercentage(overview.rejectionRate),
        },
        { label: "Expiry rate", value: formatPercentage(overview.expiryRate) },
        {
          label: "Average owner response time",
          value: `${Math.round(overview.avgResponseMinutes)} min`,
        },
        {
          label: "Completion rate",
          value: formatPercentage(overview.completionRate),
        },
        {
          label: "Cancellation rate",
          value: formatPercentage(overview.cancellationRate),
        },
        {
          label: "No show rate",
          value: formatPercentage(overview.noShowRate),
        },
        {
          label: "Vehicle confirmation missed rate",
          value: formatPercentage(overview.vehicleConfirmationMissedRate),
        },
        {
          label: "Late disclosure rate",
          value: formatPercentage(overview.lateDisclosureRate),
        },
        { label: "Issue rate", value: formatPercentage(overview.issueRate) },
        {
          label: "Average issue resolution time",
          value: `${overview.avgIssueResolutionHours.toFixed(1)} hrs`,
        },
        {
          label: "Active verified owners",
          value: String(overview.activePublishers),
        },
        { label: "Active vehicles", value: String(overview.activeVehicles) },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Operational conversion, response times, and destination performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-40">
            <Select
              aria-label="Date range"
              value={preset}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                updateParams({ range: e.target.value })
              }
              options={[
                { label: "Last 7 days", value: "7d" },
                { label: "Last 30 days", value: "30d" },
                { label: "This month", value: "this_month" },
              ]}
            />
          </div>
          <div className="w-44">
            <Select
              aria-label="Destination"
              value={destinationId}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                updateParams({
                  destinationId:
                    e.target.value === "all" ? null : e.target.value,
                })
              }
              options={[
                { label: "All destinations", value: "all" },
                ...(destinationsQuery.data || []).map((d) => ({
                  label: d.name,
                  value: d._id,
                })),
              ]}
            />
          </div>
        </div>
      </div>

      {overviewQuery.isError ? (
        <ErrorState
          message="Unable to load analytics overview."
          onRetry={() => void overviewQuery.refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Requests created"
            value={overview?.requestsCreated ?? 0}
            isLoading={overviewQuery.isLoading}
          />
          <StatCard
            label="Acceptance rate"
            value={formatPercentage(overview?.acceptanceRate)}
            isLoading={overviewQuery.isLoading}
          />
          <StatCard
            label="Completion rate"
            value={formatPercentage(overview?.completionRate)}
            isLoading={overviewQuery.isLoading}
          />
          <StatCard
            label="Avg owner response"
            value={`${Math.round(overview?.avgResponseMinutes ?? 0)} min`}
            isLoading={overviewQuery.isLoading}
          />
        </div>
      )}

      <ChartCard
        title="Requests and completed trips by destination"
        summary="Comparison of total booking requests and completed trips across active destinations."
        config={{
          totalRequests: {
            label: "Requests",
            color: "var(--chart-1)",
          },
          completedBookings: {
            label: "Completed",
            color: "var(--chart-2)",
          },
        }}
        hasEnoughData={chartData.length > 0}
        isLoading={byDestQuery.isLoading}
        isError={byDestQuery.isError}
        onRetry={() => void byDestQuery.refetch()}
        emptyMessage="No data available for the selected destination."
      >
        <BarChart data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="totalRequests"
            fill="var(--color-totalRequests)"
            radius={4}
          />
          <Bar
            dataKey="completedBookings"
            fill="var(--color-completedBookings)"
            radius={4}
          />
        </BarChart>
      </ChartCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Period overview</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {overviewRows.length === 0 ? (
              <p className="px-6 pb-6 text-xs text-muted-foreground">No data</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overviewRows.map((row) => (
                    <TableRow key={row.label}>
                      <TableCell className="text-xs">{row.label}</TableCell>
                      <TableCell className="text-xs font-medium text-right">
                        {row.value}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <p className="px-4 py-3 text-[11px] text-muted-foreground border-t border-border">
              Calculated from bookings created within the selected date range.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">By destination</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            {destRows.length === 0 ? (
              <p className="px-6 pb-6 text-xs text-muted-foreground">No data</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Destination</TableHead>
                    <TableHead className="text-right">Vehicles</TableHead>
                    <TableHead className="text-right">Requests</TableHead>
                    <TableHead className="text-right">Completed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {destRows.map((d) => (
                    <TableRow key={d.destination._id}>
                      <TableCell className="text-xs font-medium">
                        {d.destination.name}
                      </TableCell>
                      <TableCell className="text-xs text-right">
                        {d.activeVehicles}
                      </TableCell>
                      <TableCell className="text-xs text-right">
                        {d.totalRequests}
                      </TableCell>
                      <TableCell className="text-xs text-right">
                        {d.completedBookings}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <p className="px-4 py-3 text-[11px] text-muted-foreground border-t border-border">
              Destination figures reflect cumulative platform activity per city.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
