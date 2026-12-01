"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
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
import { StatusBadge } from "@/components/shared/status-badge";
import { Countdown } from "@/components/shared/countdown";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { acceptBooking, getReceivedBookings, rejectBooking } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import type { Booking } from "@/types/booking";
import { toast } from "sonner";

const BOOKING_TABS = [
  { id: "requests", label: "Requests", statuses: ["requested"] },
  { id: "upcoming", label: "Upcoming", statuses: ["confirmed"] },
  { id: "ontrip", label: "On trip", statuses: ["ongoing"] },
  {
    id: "past",
    label: "Past",
    statuses: ["completed", "no_show", "handover_declined"],
  },
  {
    id: "closed",
    label: "Closed",
    statuses: ["rejected", "expired", "cancelled", "vehicle_unavailable"],
  },
] as const;

export default function BookingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<string>("requests");
  const [search, setSearch] = useState("");
  const [acceptTarget, setAcceptTarget] = useState<Booking | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({}),
    queryFn: () => getReceivedBookings({ limit: 100 }),
    refetchInterval: tab === "requests" ? 30_000 : 60_000,
  });

  const acceptMutation = useMutation({
    mutationFn: (b: Booking) => acceptBooking(b._id, {}),
    onSuccess: () => {
      toast.success("Request accepted.");
      setAcceptTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not accept request.");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ b, reason }: { b: Booking; reason?: string }) =>
      rejectBooking(b._id, { reason }),
    onSuccess: () => {
      toast.success("Request rejected.");
      setRejectTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not reject request.");
    },
  });

  if (bookingsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const activeTab = BOOKING_TABS.find((t) => t.id === tab) ?? BOOKING_TABS[0];
  const all = bookingsQuery.data?.items ?? [];
  const q = search.trim().toLowerCase();

  const filtered = all
    .filter((b) => (activeTab.statuses as readonly string[]).includes(b.status))
    .filter((b) => {
      if (!q) return true;
      const customerName =
        typeof b.customer === "object" ? b.customer.name.toLowerCase() : "";
      return (
        b.bookingCode.toLowerCase().includes(q) || customerName.includes(q)
      );
    });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Bookings</h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            {BOOKING_TABS.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer or booking code"
          className="max-w-xs"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-sm text-muted-foreground">
          No bookings in this tab.
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Pickup</TableHead>
                <TableHead>Return</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Next step</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((b) => {
                const expired =
                  b.responseDeadlineAt &&
                  new Date(b.responseDeadlineAt).getTime() <= Date.now();
                return (
                  <TableRow
                    key={b._id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/bookings/${b._id}`)}
                  >
                    <TableCell className="font-medium">{b.bookingCode}</TableCell>
                    <TableCell>
                      {typeof b.customer === "object" ? b.customer.name : "-"}
                    </TableCell>
                    <TableCell>
                      {typeof b.vehicle === "object"
                        ? `${b.vehicle.brand} ${b.vehicle.model}`
                        : "-"}
                    </TableCell>
                    <TableCell>{b.pickupDate?.slice(0, 10) ?? "-"}</TableCell>
                    <TableCell>{b.returnDate?.slice(0, 10) ?? "-"}</TableCell>
                    <TableCell>
                      <StatusBadge label={b.status} />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {b.status === "requested" ? (
                        expired ? (
                          <span className="text-xs text-muted-foreground">
                            Expired, no reply
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            {b.responseDeadlineAt && (
                              <Countdown
                                deadline={b.responseDeadlineAt}
                                className="text-xs text-muted-foreground"
                              />
                            )}
                            <Button
                              size="sm"
                              onClick={() => setAcceptTarget(b)}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setRejectTarget(b)}
                            >
                              Reject
                            </Button>
                          </div>
                        )
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => router.push(`/bookings/${b._id}`)}
                        >
                          Open
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(acceptTarget)}
        onOpenChange={(o) => !o && setAcceptTarget(null)}
        title="Accept this request"
        targetName={acceptTarget?.bookingCode}
        consequence="The customer will be able to see your phone number and pickup details after you accept."
        actionLabel="Accept request"
        isBusy={acceptMutation.isPending}
        onConfirm={() => acceptTarget && acceptMutation.mutate(acceptTarget)}
      />

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(o) => !o && setRejectTarget(null)}
        title="Reject this request"
        targetName={rejectTarget?.bookingCode}
        consequence="The customer will be shown other vehicles. Rejecting too often lowers your reliability score."
        actionLabel="Reject request"
        destructive
        noteMode="optional"
        noteLabel="Reason (optional)"
        isBusy={rejectMutation.isPending}
        onConfirm={(note) =>
          rejectTarget &&
          rejectMutation.mutate({ b: rejectTarget, reason: note })
        }
      />
    </div>
  );
}
