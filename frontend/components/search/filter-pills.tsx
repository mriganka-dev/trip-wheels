"use client";

import React, { useState } from "react";
import { SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { SearchVehiclesParams } from "@/types/vehicle";
import clsx from "clsx";

export interface FilterPillsProps {
  params: SearchVehiclesParams;
  onFilterChange: (updates: Partial<SearchVehiclesParams>) => void;
  onClearFilters: () => void;
  className?: string;
}

export function FilterPills({
  params,
  onFilterChange,
  onClearFilters,
  className,
}: FilterPillsProps) {
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const handlePriceSelect = (maxPrice?: number) => {
    onFilterChange({ maxPrice, page: 1 });
    setOpenDropdown(null);
  };

  const handleTransmissionSelect = (transmission?: string) => {
    onFilterChange({ transmission, page: 1 });
    setOpenDropdown(null);
  };

  const handleFuelSelect = (fuelType?: string) => {
    onFilterChange({ fuelType, page: 1 });
    setOpenDropdown(null);
  };

  const handleOwnerSelect = (ownerType?: string) => {
    onFilterChange({ ownerType, page: 1 });
    setOpenDropdown(null);
  };

  const handleDistanceSelect = (maxDistanceKm?: number) => {
    onFilterChange({ maxDistanceKm, page: 1 });
    setOpenDropdown(null);
  };

  // Determine active filters
  const activeFilters: Array<{ key: keyof SearchVehiclesParams; label: string }> = [];

  if (params.maxPrice) {
    activeFilters.push({ key: "maxPrice", label: `Under ₹${params.maxPrice}` });
  }
  if (params.transmission) {
    activeFilters.push({
      key: "transmission",
      label: params.transmission === "manual" ? "Manual" : "Automatic",
    });
  }
  if (params.fuelType) {
    activeFilters.push({
      key: "fuelType",
      label: params.fuelType.toUpperCase(),
    });
  }
  if (params.ownerType) {
    activeFilters.push({
      key: "ownerType",
      label: params.ownerType === "agent" ? "Rental shop" : "Individual owner",
    });
  }
  if (params.maxDistanceKm) {
    activeFilters.push({
      key: "maxDistanceKm",
      label: `Within ${params.maxDistanceKm} km`,
    });
  }

  const removeFilter = (key: keyof SearchVehiclesParams) => {
    onFilterChange({ [key]: undefined, page: 1 });
  };

  return (
    <div className={clsx("space-y-3", className)}>
      {/* Filter Buttons Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {/* Mobile Filters button */}
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          className="md:hidden inline-flex items-center gap-2 h-10 px-4 rounded-full bg-(--surface) text-xs font-semibold text-(--ink) hover:bg-(--surface-dark) shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
          {activeFilters.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-(--brand) text-white text-[10px] flex items-center justify-center font-bold">
              {activeFilters.length}
            </span>
          )}
        </button>

        {/* Desktop Filter Pills */}
        <div className="hidden md:flex items-center gap-2">
          {/* Price Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown("price")}
              className={clsx(
                "inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-semibold transition-colors",
                params.maxPrice
                  ? "bg-(--ink) text-white"
                  : "bg-(--surface) text-(--ink) hover:bg-(--surface-dark)"
              )}
            >
              <span>{params.maxPrice ? `Under ₹${params.maxPrice}` : "Price"}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            {openDropdown === "price" && (
              <div className="absolute top-12 left-0 z-30 w-48 rounded-[16px] bg-white p-2 shadow-[var(--shadow-panel)] border border-(--line)">
                <div className="flex flex-col gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handlePriceSelect(undefined)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Any price
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePriceSelect(1000)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Under ₹1,000 / day
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePriceSelect(2000)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Under ₹2,000 / day
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePriceSelect(3500)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Under ₹3,500 / day
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Transmission Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown("transmission")}
              className={clsx(
                "inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-semibold transition-colors",
                params.transmission
                  ? "bg-(--ink) text-white"
                  : "bg-(--surface) text-(--ink) hover:bg-(--surface-dark)"
              )}
            >
              <span className="capitalize">
                {params.transmission || "Transmission"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            {openDropdown === "transmission" && (
              <div className="absolute top-12 left-0 z-30 w-44 rounded-[16px] bg-white p-2 shadow-[var(--shadow-panel)] border border-(--line)">
                <div className="flex flex-col gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleTransmissionSelect(undefined)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    All transmissions
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTransmissionSelect("manual")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Manual
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTransmissionSelect("automatic")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Automatic
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Fuel Type Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown("fuel")}
              className={clsx(
                "inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-semibold transition-colors",
                params.fuelType
                  ? "bg-(--ink) text-white"
                  : "bg-(--surface) text-(--ink) hover:bg-(--surface-dark)"
              )}
            >
              <span className="capitalize">{params.fuelType || "Fuel"}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            {openDropdown === "fuel" && (
              <div className="absolute top-12 left-0 z-30 w-44 rounded-[16px] bg-white p-2 shadow-[var(--shadow-panel)] border border-(--line)">
                <div className="flex flex-col gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleFuelSelect(undefined)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    All fuels
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFuelSelect("petrol")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Petrol
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFuelSelect("diesel")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Diesel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFuelSelect("electric")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Electric
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFuelSelect("cng")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    CNG
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Owner Type Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown("owner")}
              className={clsx(
                "inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-semibold transition-colors",
                params.ownerType
                  ? "bg-(--ink) text-white"
                  : "bg-(--surface) text-(--ink) hover:bg-(--surface-dark)"
              )}
            >
              <span>
                {params.ownerType === "agent"
                  ? "Rental shop"
                  : params.ownerType === "individual"
                  ? "Individual"
                  : "Owner type"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            {openDropdown === "owner" && (
              <div className="absolute top-12 left-0 z-30 w-44 rounded-[16px] bg-white p-2 shadow-[var(--shadow-panel)] border border-(--line)">
                <div className="flex flex-col gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleOwnerSelect(undefined)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    All owners
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOwnerSelect("agent")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Rental shop (agent)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOwnerSelect("individual")}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Individual owner
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Distance Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown("distance")}
              className={clsx(
                "inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-semibold transition-colors",
                params.maxDistanceKm
                  ? "bg-(--ink) text-white"
                  : "bg-(--surface) text-(--ink) hover:bg-(--surface-dark)"
              )}
            >
              <span>
                {params.maxDistanceKm
                  ? `${params.maxDistanceKm} km`
                  : "Distance"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            {openDropdown === "distance" && (
              <div className="absolute top-12 left-0 z-30 w-44 rounded-[16px] bg-white p-2 shadow-[var(--shadow-panel)] border border-(--line)">
                <div className="flex flex-col gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleDistanceSelect(undefined)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Any distance
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDistanceSelect(5)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Within 5 km
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDistanceSelect(10)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Within 10 km
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDistanceSelect(25)}
                    className="p-2 text-left rounded-[8px] hover:bg-(--surface) font-medium"
                  >
                    Within 25 km
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active Filter Tags */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {activeFilters.map((f) => (
            <span
              key={f.key}
              className="inline-flex items-center gap-1.5 h-7 pl-3 pr-2 rounded-full bg-(--surface) text-xs font-medium text-(--ink)"
            >
              <span>{f.label}</span>
              <button
                type="button"
                onClick={() => removeFilter(f.key)}
                className="hover:text-(--negative) p-0.5 rounded-full"
                aria-label={`Remove filter ${f.label}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-semibold text-(--brand) hover:underline px-2 py-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Mobile Bottom Sheet Filters */}
      <BottomSheet
        isOpen={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        title="Filter vehicles"
      >
        <div className="space-y-6 pt-2 pb-6">
          {/* Price */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-(--ink) mb-2">
              Price
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Any price", val: undefined },
                { label: "Under ₹1,000", val: 1000 },
                { label: "Under ₹2,000", val: 2000 },
                { label: "Under ₹3,500", val: 3500 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onFilterChange({ maxPrice: opt.val, page: 1 })}
                  className={clsx(
                    "h-9 px-4 rounded-full text-xs font-semibold",
                    params.maxPrice === opt.val
                      ? "bg-(--brand) text-white"
                      : "bg-(--surface) text-(--ink)"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Transmission */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-(--ink) mb-2">
              Transmission
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "All", val: undefined },
                { label: "Manual", val: "manual" },
                { label: "Automatic", val: "automatic" },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onFilterChange({ transmission: opt.val, page: 1 })}
                  className={clsx(
                    "h-9 px-4 rounded-full text-xs font-semibold",
                    params.transmission === opt.val
                      ? "bg-(--brand) text-white"
                      : "bg-(--surface) text-(--ink)"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fuel */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-(--ink) mb-2">
              Fuel
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "All", val: undefined },
                { label: "Petrol", val: "petrol" },
                { label: "Diesel", val: "diesel" },
                { label: "Electric", val: "electric" },
                { label: "CNG", val: "cng" },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onFilterChange({ fuelType: opt.val, page: 1 })}
                  className={clsx(
                    "h-9 px-4 rounded-full text-xs font-semibold",
                    params.fuelType === opt.val
                      ? "bg-(--brand) text-white"
                      : "bg-(--surface) text-(--ink)"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-(--line) flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClearFilters();
                setMobileSheetOpen(false);
              }}
              className="flex-1 h-12 rounded-full border border-(--line) text-xs font-semibold text-(--ink)"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setMobileSheetOpen(false)}
              className="flex-1 h-12 rounded-full bg-(--brand) text-white text-xs font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
