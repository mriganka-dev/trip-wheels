"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { getBackupVehicles } from "@/lib/api/bookings";
import { queryKeys } from "@/lib/query-keys";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface BackupVehiclesListProps {
  bookingId: string;
  startAt: string;
  endAt: string;
}

export function BackupVehiclesList({
  bookingId,
  startAt,
  endAt,
}: BackupVehiclesListProps) {
  const {
    data: backups,
    isLoading,
    isError,
  } = useQuery({
    queryKey: queryKeys.bookings.backups(bookingId),
    queryFn: () => getBackupVehicles(bookingId),
    staleTime: 60000,
  });

  const vehicles = Array.isArray(backups) ? backups.slice(0, 3) : [];

  if (isLoading) {
    return (
      <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
        <h3 className="text-lg font-bold text-(--ink)">
          Similar Available Vehicles
        </h3>
        <p className="mt-1 text-xs text-(--ink-soft)">
          Checking other available vehicles for your dates...
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-56 w-full rounded-[16px]" />
          <Skeleton className="h-56 w-full rounded-[16px]" />
          <Skeleton className="h-56 w-full rounded-[16px]" />
        </div>
      </div>
    );
  }

  if (isError || vehicles.length === 0) {
    return (
      <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
        <h3 className="text-lg font-bold text-(--ink)">
          Other Options
        </h3>
        <p className="mt-1 text-sm text-(--ink-soft)">
          No direct backup matches were found for these exact dates. You can search other available vehicles in this destination.
        </p>
        <div className="mt-4">
          <Link href="/search">
            <Button variant="secondary" size="sm">
              Search All Vehicles
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <div>
        <h3 className="text-lg font-bold text-(--ink)">
          Similar Available Vehicles
        </h3>
        <p className="mt-1 text-xs text-(--ink-soft)">
          You can request any of these similar vehicles for the exact same trip dates.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {vehicles.map((v) => {
          const primaryPhoto =
            v.images?.find((img) => img.isPrimary)?.url ||
            v.images?.[0]?.url;
          const bookUrl = `/book/${v._id}?startAt=${encodeURIComponent(
            startAt
          )}&endAt=${encodeURIComponent(endAt)}`;

          return (
            <div
              key={v._id}
              className="flex flex-col justify-between rounded-[20px] bg-white p-4 shadow-2xs"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-(--surface)">
                  {primaryPhoto ? (
                    <Image
                      src={primaryPhoto}
                      alt={`${v.brand} ${v.model}`}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-(--ink-soft)">
                      No photo
                    </div>
                  )}
                </div>

                <div className="mt-3">
                  <div className="flex items-baseline justify-between gap-1">
                    <h4 className="text-sm font-bold text-(--ink) truncate">
                      {v.brand} {v.model}
                    </h4>
                    {v.year && (
                      <span className="text-[11px] font-semibold text-(--ink-soft)">
                        {v.year}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="rounded-full bg-(--surface) px-2 py-0.5 text-[10px] font-medium text-(--ink) capitalize">
                      {v.type}
                    </span>
                    <span className="rounded-full bg-(--surface) px-2 py-0.5 text-[10px] font-medium text-(--ink) capitalize">
                      {v.transmission}
                    </span>
                    <span className="rounded-full bg-(--surface) px-2 py-0.5 text-[10px] font-medium text-(--ink) capitalize">
                      {v.fuelType}
                    </span>
                  </div>

                  <p className="mt-2.5 font-bold text-sm text-(--ink)">
                    {formatCurrency(v.pricing?.perDay || 0)}
                    <span className="text-xs font-normal text-(--ink-soft)"> / day</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-(--line)">
                <Link href={bookUrl} className="block">
                  <Button variant="secondary" size="sm" className="w-full text-xs">
                    Request for same dates
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
