"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, ArrowDownUp, ArrowUpRight } from "lucide-react";
import SimpleBar from "simplebar-react";
import { CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { DashboardCard } from "../../shared/dashboard-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getReceivedBookings } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import { getBookingStatusMeta, type StatusTone } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";

const toneClasses: Record<StatusTone, string> = {
  brand: "bg-primary/10 text-primary",
  warning: "bg-warning/15 text-warning-foreground",
  negative: "bg-destructive/10 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

function getInitials(name?: string | null): string {
  if (!name) return "C";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ProjectsOrders() {
  const { isAuthenticated } = useAuth();

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.received({ limit: 10 }),
    queryFn: () => getReceivedBookings({ limit: 10 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const bookings = bookingsQuery.data?.items ?? [];

  return (
    <DashboardCard className="flex flex-col gap-0!">
      <CardHeader className="border-b border-border flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <ClipboardList size={16} className="text-foreground" />
          <span>Recent bookings</span>
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false} render={<Link href="/bookings" />}
          className="text-xs text-muted-foreground hover:text-primary"
        >
          View all
        </Button>
      </CardHeader>

      <CardContent className="px-0!">
        {bookingsQuery.isLoading ? (
          <div className="p-4 flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full" />
            ))}
          </div>
        ) : bookingsQuery.isError ? (
          <div className="p-6 text-sm text-muted-foreground text-center">
            Could not load recent bookings.
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground text-center">
            No bookings yet.
          </div>
        ) : (
          <SimpleBar>
            <div className="overflow-x-auto">
              <div className="min-w-[820px]">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-border">
                      <TableHead className="pl-4! px-4 py-3 h-auto text-sm font-normal text-muted-foreground w-[180px]">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          Booking
                          <ArrowDownUp size={14} className="text-muted-foreground shrink-0" />
                        </div>
                      </TableHead>
                      <TableHead className="px-4 py-3 h-auto text-sm font-normal text-muted-foreground">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          Customer
                          <ArrowDownUp size={14} className="text-muted-foreground shrink-0" />
                        </div>
                      </TableHead>
                      <TableHead className="px-4 py-3 h-auto text-sm font-normal text-muted-foreground w-[160px]">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          Status
                          <ArrowDownUp size={14} className="text-muted-foreground shrink-0" />
                        </div>
                      </TableHead>
                      <TableHead className="px-4 py-3 h-auto text-sm font-normal text-muted-foreground w-[180px]">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          Pickup
                          <ArrowDownUp size={14} className="text-muted-foreground shrink-0" />
                        </div>
                      </TableHead>
                      <TableHead className="px-4 py-3 h-auto text-sm font-normal text-muted-foreground w-[180px]">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          Reply by
                          <ArrowDownUp size={14} className="text-muted-foreground shrink-0" />
                        </div>
                      </TableHead>
                      <TableHead className="pr-4! px-2 py-3 h-auto w-[48px]" />
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {bookings.map((booking) => {
                      const statusMeta = getBookingStatusMeta(booking.status);
                      const vehicleName = booking.vehicle
                        ? `${booking.vehicle.brand} ${booking.vehicle.model}`
                        : "Vehicle";
                      const customerName = booking.customer?.fullName || "Customer";
                      const replyDeadline = booking.responseDeadlineAt
                        ? formatDateTime(booking.responseDeadlineAt)
                        : "-";

                      return (
                        <TableRow
                          key={booking._id}
                          className="border-border hover:bg-muted/30"
                        >
                          <TableCell className="pl-4! px-4 py-3 w-[180px]">
                            <div className="flex flex-col leading-5">
                              <span className="text-sm font-medium text-foreground whitespace-nowrap">
                                {booking.bookingCode}
                              </span>
                              <span className="text-sm font-normal text-muted-foreground whitespace-nowrap">
                                {vehicleName}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8 shrink-0">
                                <AvatarFallback>
                                  {getInitials(customerName)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col leading-5">
                                <span className="text-sm font-medium text-foreground whitespace-nowrap">
                                  {customerName}
                                </span>
                                <span className="text-sm font-normal text-muted-foreground whitespace-nowrap">
                                  {booking.pickup?.mode === "fixed"
                                    ? "Fixed pickup"
                                    : "Agreed pickup"}
                                </span>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="px-4 py-3 w-[160px]">
                            <span
                              className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-normal whitespace-nowrap ${toneClasses[statusMeta.tone]}`}
                            >
                              {statusMeta.label}
                            </span>
                          </TableCell>

                          <TableCell className="px-4 py-3 w-[180px]">
                            <span className="text-sm font-normal text-muted-foreground whitespace-nowrap">
                              {formatDateTime(booking.startAt)}
                            </span>
                          </TableCell>

                          <TableCell className="px-4 py-3 w-[180px]">
                            <span className="text-sm font-normal text-muted-foreground whitespace-nowrap">
                              {replyDeadline}
                            </span>
                          </TableCell>

                          <TableCell className="pr-4! px-2 py-3 w-[48px]">
                            <Button
                              variant="ghost"
                              size="icon"
                              nativeButton={false} render={<Link href={`/bookings/${booking._id}`} />}
                              className="p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                              aria-label="Open booking"
                            >
                              <ArrowUpRight size={16} className="text-foreground" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </SimpleBar>
        )}
      </CardContent>
    </DashboardCard>
  );
}
