"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Container } from "@/components/layout/container";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import { BookingListItem } from "@/components/booking/booking-list-item";
import { getMyBookings } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import { ArrowRight } from "lucide-react";
import type { BookingStatus } from "@/lib/constants";
import type { Booking } from "@/types/booking";
import clsx from "clsx";

const UPCOMING_STATUSES: BookingStatus[] = ["requested", "confirmed", "ongoing"];
const PAST_STATUSES: BookingStatus[] = ["completed", "no_show", "handover_declined"];
const CLOSED_STATUSES: BookingStatus[] = [
  "rejected",
  "expired",
  "cancelled_by_customer",
  "cancelled_by_publisher",
  "vehicle_unavailable",
];

const ITEMS_PER_PAGE = 8;

export default function MyBookingsPage() {
  const [activeTab, setActiveTab] = useState<"upcoming" | "past" | "closed">(
    "upcoming"
  );
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.bookings.mine(),
    queryFn: () => getMyBookings(1, 100),
    refetchInterval: (query) => {
      const items = query.state.data?.items || [];
      const hasPending = items.some((b: Booking) => b.status === "requested");
      return hasPending ? 60000 : false;
    },
    refetchOnWindowFocus: true,
  });

  const allBookings = data?.items || [];

  const upcomingBookings = allBookings.filter((b) =>
    UPCOMING_STATUSES.includes(b.status)
  );
  const pastBookings = allBookings.filter((b) =>
    PAST_STATUSES.includes(b.status)
  );
  const closedBookings = allBookings.filter((b) =>
    CLOSED_STATUSES.includes(b.status)
  );

  const activeList =
    activeTab === "upcoming"
      ? upcomingBookings
      : activeTab === "past"
      ? pastBookings
      : closedBookings;

  const totalPages = Math.ceil(activeList.length / ITEMS_PER_PAGE) || 1;
  const paginatedList = activeList.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const handleTabChange = (tab: "upcoming" | "past" | "closed") => {
    setActiveTab(tab);
    setPage(1);
  };

  return (
    <main className="py-10 md:py-16 min-h-screen">
      <Container size="narrow">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-(--ink) tracking-tight">
            My bookings
          </h1>
          <p className="mt-2 text-sm text-(--ink-soft)">
            Track your vehicle requests, view confirmations and review completed trips.
          </p>
        </div>

        {isError && (
          <div className="py-6">
            <ErrorState
              title="Unable to load bookings"
              message={
                error instanceof Error
                  ? error.message
                  : "A network issue prevented loading your bookings."
              }
              onRetry={() => refetch()}
            />
          </div>
        )}

        {isLoading && (
          <div className="space-y-4">
            <div className="h-14 w-80 bg-(--surface) animate-pulse rounded-[16px]" />
            <div className="h-32 w-full bg-(--surface) animate-pulse rounded-[24px]" />
            <div className="h-32 w-full bg-(--surface) animate-pulse rounded-[24px]" />
          </div>
        )}

        {!isLoading && !isError && (
          <div className="space-y-6">
            {/* Pill tabs (same style as the search tabs) */}
            <div
              role="tablist"
              aria-label="Booking categories"
              className="inline-flex items-center gap-1 p-1.5 rounded-[16px] bg-(--surface)"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "upcoming"}
                onClick={() => handleTabChange("upcoming")}
                className={clsx(
                  "h-11 px-5 rounded-[12px] text-xs sm:text-sm font-semibold transition-colors select-none",
                  activeTab === "upcoming"
                    ? "bg-(--ink) text-white"
                    : "text-(--ink-soft) hover:text-(--ink)"
                )}
              >
                Upcoming & active ({upcomingBookings.length})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "past"}
                onClick={() => handleTabChange("past")}
                className={clsx(
                  "h-11 px-5 rounded-[12px] text-xs sm:text-sm font-semibold transition-colors select-none",
                  activeTab === "past"
                    ? "bg-(--ink) text-white"
                    : "text-(--ink-soft) hover:text-(--ink)"
                )}
              >
                Past ({pastBookings.length})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "closed"}
                onClick={() => handleTabChange("closed")}
                className={clsx(
                  "h-11 px-5 rounded-[12px] text-xs sm:text-sm font-semibold transition-colors select-none",
                  activeTab === "closed"
                    ? "bg-(--ink) text-white"
                    : "text-(--ink-soft) hover:text-(--ink)"
                )}
              >
                Closed ({closedBookings.length})
              </button>
            </div>

            {/* List or Empty State */}
            {activeList.length === 0 ? (
              <div className="rounded-[24px] bg-(--surface) p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4">
                <h3 className="text-xl font-bold text-(--ink) tracking-tight">
                  {activeTab === "upcoming"
                    ? "No upcoming or active requests"
                    : activeTab === "past"
                    ? "No completed trips yet"
                    : "No closed bookings"}
                </h3>
                <p className="text-sm text-(--ink-soft) leading-relaxed">
                  {activeTab === "upcoming"
                    ? "You do not have any pending requests or active journeys right now. Ready to plan a trip?"
                    : activeTab === "past"
                    ? "Your completed journeys and reviews will appear here once trips are finished."
                    : "Declined, expired and cancelled bookings will be archived here."}
                </p>

                {activeTab === "upcoming" && (
                  <div className="pt-2">
                    <Link
                      href="/"
                      className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-(--brand) text-white font-semibold text-xs hover:bg-(--brand-dark) transition-colors select-none"
                    >
                      <span>Find a vehicle</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {paginatedList.map((booking) => (
                  <BookingListItem key={booking._id} booking={booking} />
                ))}

                {totalPages > 1 && (
                  <div className="pt-4 flex justify-center">
                    <Pagination
                      page={page}
                      totalPages={totalPages}
                      onPageChange={setPage}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Container>
    </main>
  );
}
