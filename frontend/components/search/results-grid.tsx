import React from "react";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import type { Vehicle, SearchVehiclesParams } from "@/types/vehicle";
import clsx from "clsx";

export interface ResultsGridProps {
  vehicles: Vehicle[];
  totalItems: number;
  page: number;
  totalPages: number;
  destinationName?: string;
  from?: string;
  to?: string;
  sort?: SearchVehiclesParams["sort"];
  onSortChange: (newSort?: SearchVehiclesParams["sort"]) => void;
  onPageChange: (newPage: number) => void;
  isLoading?: boolean;
  className?: string;
}

export function ResultsGrid({
  vehicles,
  totalItems,
  page,
  totalPages,
  destinationName,
  from,
  to,
  sort,
  onSortChange,
  onPageChange,
  isLoading = false,
  className,
}: ResultsGridProps) {
  if (isLoading && vehicles.length === 0) {
    return (
      <div className={clsx("space-y-6", className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-9 w-36 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-[24px] bg-(--surface) p-4 space-y-4">
              <Skeleton className="aspect-[4/3] w-full rounded-[16px]" />
              <Skeleton className="h-5 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-6 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={clsx("space-y-6", className)}>
      {/* Results header: count and sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-(--line)">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight">
            {totalItems} {totalItems === 1 ? "vehicle" : "vehicles"} available
            {destinationName ? ` in ${destinationName}` : ""}
          </h2>
        </div>

        {/* Sort select */}
        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs font-semibold text-(--ink-soft) shrink-0">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sort || "reliability"}
            onChange={(e) =>
              onSortChange(
                e.target.value as SearchVehiclesParams["sort"]
              )
            }
            className="h-10 pl-3 pr-8 rounded-full bg-(--surface) text-xs font-semibold text-(--ink) border-none cursor-pointer focus-visible:outline-2 focus-visible:outline-(--brand)"
          >
            <option value="reliability">Reliability</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="distance">Nearest</option>
          </select>
        </div>
      </div>

      {/* Grid: 3 cols desktop, 2 tablets, 1 phone */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle._id}
            vehicle={vehicle}
            from={from}
            to={to}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pt-4 flex justify-center">
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
