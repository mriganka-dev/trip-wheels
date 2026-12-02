"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon } from "lucide-react";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DataTableShell, type DataTableColumn } from "@/components/shared/data-table-shell";
import { StatusBadge } from "@/components/shared/status-badge";
import { Countdown } from "@/components/shared/countdown";
import {
  AcceptBookingDialog,
  RejectBookingDialog,
} from "@/components/bookings/booking-action-dialogs";
import { useAuth } from "@/hooks/use-auth";
import { useUrlState } from "@/hooks/use-url-state";
import { getReceivedBookings } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import { formatDateTime } from "@/lib/format";
import type { Booking } from "@/types/booking";

const TAB_STATUSES: Record<string, string[]> = {
  requests: ["requested"],
  upcoming: ["confirmed"],
  on_trip: ["ongoing"],
  past: ["completed", "no_show", "handover_declined"],
  closed: [
    "rejected",
    "expired",
    "cancelled_by_customer",
    "cancelled_by_publisher",
    "vehicle_unavailable",
  ],
};

export default function BookingsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [urlState, setParams] = useUrlState({
    tab: "requests",
    q: undefined as string | undefined,
    page: "1",
  });

  const activeTab = urlState.tab || "requests";
  const search = urlState.q || "";
  const page = Number(urlState.page || "1");

  const [acceptTarget, setAcceptTarget] = useState<Booking | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({ page, limit: 50 }),
    queryFn: () => getReceivedBookings({ page, limit: 50 }),
    enabled: isAuthenticated,
    refetchInterval: activeTab === "requests" ? 30_000 : false,
    retry: false,
  });

  const allBookings = bookingsQuery.data?.items ?? [];
  const allowedStatuses = TAB_STATUSES[activeTab] ?? TAB_STATUSES.requests;

  let filtered = allBookings.filter((b) => allowedStatuses.includes(b.status));
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (b) =>
        b.bookingCode.toLowerCase().includes(q) ||
        (b.customer?.fullName ?? "").toLowerCase().includes(q)
    );
  }

  if (activeTab === "requests") {
    filtered = [...filtered].sort((a, b) => {
      const da = a.responseDeadlineAt ? new Date(a.responseDeadlineAt).getTime() : 0;
      const db = b.responseDeadlineAt ? new Date(b.responseDeadlineAt).getTime() : 0;
      return da - db;
    });
  }

  const columns: DataTableColumn<Booking>[] = [
    {
      key: "booking",
      header: "Booking",
      cell: (b) => <span className="font-medium">{b.bookingCode}</span>,
    },
    {
      key: "customer",
      header: "Customer",
      cell: (b) => b.customer?.fullName || "Customer",
    },
    {
      key: "vehicle",
      header: "Vehicle",
      cell: (b) =>
        b.vehicle ? `${b.vehicle.brand} ${b.vehicle.model}` : "Vehicle",
    },
    {
      key: "pickup",
      header: "Pickup",
      cell: (b) => formatDateTime(b.startAt),
    },
    {
      key: "return",
      header: "Return",
      cell: (b) => formatDateTime(b.endAt),
    },
    {
      key: "status",
      header: "Status",
      cell: (b) => <StatusBadge kind="booking" status={b.status} />,
    },
    {
      key: "next",
      header: "Next step",
      cell: (b) => {
        if (b.status === "requested") {
          const expired = b.responseDeadlineAt
            ? new Date(b.responseDeadlineAt).getTime() <= Date.now()
            : false;

          if (expired) {
            return (
              <span className="text-xs text-destructive">Expired, no reply</span>
            );
          }

          return (
            <div
              className="flex flex-wrap items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {b.responseDeadlineAt && (
                <Countdown deadline={b.responseDeadlineAt} className="text-xs" />
              )}
              <Button
                type="button"
                size="sm"
                onClick={() => setAcceptTarget(b)}
              >
                Accept
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setRejectTarget(b)}
              >
                Reject
              </Button>
            </div>
          );
        }

        if (b.status === "confirmed" && !b.vehicleConfirmation?.confirmedAt) {
          return (
            <span className="text-xs text-muted-foreground">
              Confirm vehicle
            </span>
          );
        }

        return <span className="text-xs text-muted-foreground">-</span>;
      },
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Bookings" />

      <Card>
        <CardHeader className="border-b border-border flex flex-row flex-wrap items-center justify-between gap-4">
          <CardTitle className="text-base">Bookings</CardTitle>

          <div className="relative sm:max-w-72 w-full">
            <SearchIcon
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) =>
                setParams({ q: e.target.value || undefined, page: "1" })
              }
              placeholder="Search by customer or booking code"
              className="pl-9!"
            />
          </div>
        </CardHeader>

        <CardContent className="p-6 flex flex-col gap-4">
          <Tabs
            value={activeTab}
            onValueChange={(val) => setParams({ tab: val, page: "1" })}
          >
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="requests">Requests</TabsTrigger>
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="on_trip">On trip</TabsTrigger>
              <TabsTrigger value="past">Past</TabsTrigger>
              <TabsTrigger value="closed">Closed</TabsTrigger>
            </TabsList>
          </Tabs>

          <DataTableShell
            columns={columns}
            data={filtered}
            rowKey={(b) => b._id}
            onRowClick={(b) => router.push(`/bookings/${b._id}`)}
            isLoading={bookingsQuery.isLoading}
            isError={bookingsQuery.isError}
            onRetry={() => bookingsQuery.refetch()}
            emptyMessage="No bookings in this tab."
            page={page}
            limit={50}
            totalItems={filtered.length}
            onPageChange={(nextPage) => setParams({ page: String(nextPage) })}
          />
        </CardContent>
      </Card>

      <AcceptBookingDialog
        booking={acceptTarget}
        open={Boolean(acceptTarget)}
        onOpenChange={(open) => {
          if (!open) setAcceptTarget(null);
        }}
      />

      <RejectBookingDialog
        booking={rejectTarget}
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
      />
    </div>
  );
}
