"use client";

import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Container } from "@/components/layout/container";
import { SearchPanel } from "@/components/search/search-panel";
import { FilterPills } from "@/components/search/filter-pills";
import { ResultsGrid } from "@/components/search/results-grid";
import { EmptyResults } from "@/components/search/empty-results";
import { ErrorState } from "@/components/ui/error-state";
import { searchVehicles } from "@/lib/api/vehicles";
import { getActiveDestinations } from "@/lib/api/destinations";
import { queryKeys } from "@/lib/query-keys";
import { APP_NAME } from "@/lib/constants";
import type { SearchVehiclesParams } from "@/types/vehicle";
import type { Destination } from "@/types/destination";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const destinationParam = searchParams.get("destination") || "";
  const fromParam = searchParams.get("from") || "";
  const toParam = searchParams.get("to") || "";
  const typeParam = searchParams.get("type") || undefined;
  const minPriceParam = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const maxPriceParam = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
  const transmissionParam = searchParams.get("transmission") || undefined;
  const fuelTypeParam = searchParams.get("fuelType") || undefined;
  const ownerTypeParam = searchParams.get("ownerType") || undefined;
  const nearLandmarkParam = searchParams.get("nearLandmark") || undefined;
  const maxDistanceKmParam = searchParams.get("maxDistanceKm") ? Number(searchParams.get("maxDistanceKm")) : undefined;
  const sortParam = (searchParams.get("sort") as SearchVehiclesParams["sort"]) || undefined;
  const pageParam = searchParams.get("page") ? Number(searchParams.get("page")) : 1;

  const currentParams: SearchVehiclesParams = {
    destination: destinationParam,
    from: fromParam,
    to: toParam,
    type: typeParam,
    minPrice: minPriceParam,
    maxPrice: maxPriceParam,
    transmission: transmissionParam,
    fuelType: fuelTypeParam,
    ownerType: ownerTypeParam,
    nearLandmark: nearLandmarkParam,
    maxDistanceKm: maxDistanceKmParam,
    sort: sortParam,
    page: pageParam,
    limit: 12,
  };

  const { data: destinations } = useQuery<Destination[]>({
    queryKey: queryKeys.destinations.all,
    queryFn: getActiveDestinations,
    staleTime: 60 * 60 * 1000,
  });

  const currentDestination = destinations?.find(
    (d) => d.slug.toLowerCase() === destinationParam.toLowerCase()
  );

  const canSearch = Boolean(destinationParam && fromParam && toParam);
  const destinationDisplayName = currentDestination?.name || destinationParam;

  useEffect(() => {
    if (destinationDisplayName) {
      document.title = `Bikes and cars in ${destinationDisplayName} | ${APP_NAME}`;
    } else {
      document.title = `Search bikes and cars | ${APP_NAME}`;
    }
  }, [destinationDisplayName]);

  const {
    data: searchData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.vehicles.search(currentParams as unknown as Record<string, unknown>),
    queryFn: () => searchVehicles(currentParams),
    enabled: canSearch,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });

  const updateFilters = (newParams: Partial<SearchVehiclesParams>) => {
    const nextQuery = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(newParams)) {
      if (value === undefined || value === null || value === "") {
        nextQuery.delete(key);
      } else {
        nextQuery.set(key, String(value));
      }
    }

    router.push(`/search?${nextQuery.toString()}`);
  };

  const handleClearAllFilters = () => {
    const nextQuery = new URLSearchParams();
    if (destinationParam) nextQuery.set("destination", destinationParam);
    if (fromParam) nextQuery.set("from", fromParam);
    if (toParam) nextQuery.set("to", toParam);
    if (typeParam) nextQuery.set("type", typeParam);
    nextQuery.set("page", "1");
    router.push(`/search?${nextQuery.toString()}`);
  };

  return (
    <main className="py-8 md:py-12 min-h-screen">
      <Container>
        {/* Title block */}
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-(--ink) tracking-tight">
            {destinationDisplayName
              ? `Bikes and cars in ${destinationDisplayName}`
              : "Search bikes and cars"}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-(--ink-soft)">
            Compare verified rental shops and local owners. Pay when you collect the keys.
          </p>
        </div>

        {/* Compact Search Panel */}
        <div className="mb-8">
          <SearchPanel
            initialDestination={destinationParam}
            initialFrom={fromParam}
            initialTo={toParam}
            initialType={typeParam || "all"}
            destinations={destinations}
            mode="compact"
          />
        </div>

        {!canSearch && (
          <div className="rounded-[24px] bg-(--surface) p-8 sm:p-12 text-center text-sm text-(--ink-soft) max-w-xl mx-auto">
            Select a destination and rental dates above to view available vehicles.
          </div>
        )}

        {canSearch && isError && (
          <div className="py-12">
            <ErrorState
              title="Unable to load search results"
              message={
                error instanceof Error
                  ? error.message
                  : "A network issue prevented loading vehicles. Please try again."
              }
              onRetry={() => refetch()}
            />
          </div>
        )}

        {canSearch && !isError && (
          <div className="space-y-6">
            {/* Filter pills row */}
            <FilterPills
              params={currentParams}
              onFilterChange={updateFilters}
              onClearFilters={handleClearAllFilters}
            />

            {/* Results Grid or Empty State */}
            {searchData && searchData.items.length === 0 ? (
              <EmptyResults
                destinationName={destinationDisplayName || "this destination"}
                suggestions={searchData.suggestions}
                from={fromParam}
                to={toParam}
                onResetFilters={handleClearAllFilters}
              />
            ) : (
              <ResultsGrid
                vehicles={searchData?.items || []}
                totalItems={searchData?.totalItems || 0}
                page={currentParams.page || 1}
                totalPages={searchData?.totalPages || 1}
                destinationName={destinationDisplayName}
                from={fromParam}
                to={toParam}
                sort={currentParams.sort}
                onSortChange={(sort) => updateFilters({ sort, page: 1 })}
                onPageChange={(page) => updateFilters({ page })}
                isLoading={isLoading}
              />
            )}
          </div>
        )}
      </Container>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-12">
          <Container>
            <div className="h-10 w-64 bg-(--surface) animate-pulse rounded-full mb-8" />
            <div className="h-24 w-full bg-(--surface) animate-pulse rounded-[24px]" />
          </Container>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
