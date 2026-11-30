"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/lib/format";
import { getVehicleReviews } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Rating } from "@/components/ui/rating";
import type { VehicleReviewsData } from "@/types/review";
import clsx from "clsx";

export interface VehicleReviewsProps {
  vehicleId: string;
  ratingAvg?: number;
  ratingCount?: number;
  className?: string;
}

export function VehicleReviews({
  vehicleId,
  ratingAvg,
  ratingCount,
  className,
}: VehicleReviewsProps) {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<VehicleReviewsData>({
    queryKey: queryKeys.vehicles.reviews(vehicleId, page),
    queryFn: () => getVehicleReviews(vehicleId, page, 5),
    staleTime: 60 * 1000,
  });

  const reviews = data?.items || [];
  const totalPages = data?.totalPages || 0;

  return (
    <div className={clsx("rounded-[24px] bg-(--surface) p-6 sm:p-8", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-(--line) gap-2">
        <div>
          <h2 className="text-xl font-bold text-(--ink) tracking-tight">
            Customer reviews
          </h2>
          <p className="text-xs text-(--ink-soft) mt-1">
            Verified traveler feedback from completed bookings
          </p>
        </div>

        {typeof ratingAvg === "number" && ratingAvg > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Rating score={ratingAvg} count={ratingCount || reviews.length} size="md" />
          </div>
        )}
      </div>

      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-[16px]" />
          <Skeleton className="h-20 w-full rounded-[16px]" />
        </div>
      )}

      {!isLoading && reviews.length === 0 && (
        <div className="py-8 text-center text-sm text-(--ink-soft)">
          No traveler reviews yet for this vehicle.
        </div>
      )}

      {!isLoading && reviews.length > 0 && (
        <div className="divide-y divide-(--line)">
          {reviews.map((rev) => (
            <div key={rev._id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-semibold text-sm text-(--ink)">
                  {rev.reviewer?.fullName || "Verified Traveler"}
                </span>
                <span className="text-xs text-(--ink-soft)">
                  {formatDate(rev.createdAt)}
                </span>
              </div>

              <div className="mb-2">
                <Rating score={rev.rating} size="sm" showScore={false} />
              </div>

              {rev.comment && (
                <p className="text-sm text-(--ink-soft) leading-relaxed">
                  {rev.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pt-6 border-t border-(--line) flex justify-center">
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      )}
    </div>
  );
}
