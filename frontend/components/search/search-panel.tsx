"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Calendar, ChevronDown, ArrowRight } from "lucide-react";
import { getActiveDestinations } from "@/lib/api/destinations";
import { queryKeys } from "@/lib/query-keys";
import { formatDateTimeShort, getDefaultBookingDates } from "@/lib/format";
import { validateSearchInputs } from "@/lib/search-validation";
import type { Destination } from "@/types/destination";
import clsx from "clsx";

export interface SearchPanelProps {
  initialDestination?: string;
  initialFrom?: string;
  initialTo?: string;
  initialType?: string;
  destinations?: Destination[];
  mode?: "hero" | "compact";
  className?: string;
}

function ConcaveCorner() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="text-white fill-current block"
    >
      <path d="M0 0 A 20 20 0 0 0 20 20 H 0 V 0 Z" />
    </svg>
  );
}

export function SearchPanel({
  initialDestination = "",
  initialFrom,
  initialTo,
  initialType = "all",
  destinations: preloadedDestinations,
  mode = "hero",
  className,
}: SearchPanelProps) {
  const router = useRouter();
  const defaults = getDefaultBookingDates();

  const [destination, setDestination] = useState(initialDestination);
  const [from, setFrom] = useState(initialFrom || defaults.from);
  const [to, setTo] = useState(initialTo || defaults.to);
  const [type, setType] = useState<string>(
    initialType === "bike" || initialType === "car" ? initialType : "bike"
  );
  const [error, setError] = useState<string | null>(null);

  const { data: fetchedDestinations } = useQuery<Destination[]>({
    queryKey: queryKeys.destinations.all,
    queryFn: getActiveDestinations,
    enabled: !preloadedDestinations || preloadedDestinations.length === 0,
    staleTime: 60 * 60 * 1000,
  });

  const availableDestinations = preloadedDestinations || fetchedDestinations || [];
  const selectedDestObj = availableDestinations.find(
    (d) => d.slug.toLowerCase() === destination.toLowerCase()
  );

  const isHero = mode === "hero";

  const handleTabChange = (newType: "bike" | "car") => {
    setType(newType);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateSearchInputs({ destination, from, to });
    if (!validation.isValid && validation.error) {
      setError(validation.error);
      return;
    }

    const params = new URLSearchParams();
    if (destination) params.set("destination", destination);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (type && type !== "all") params.set("type", type);
    params.set("page", "1");

    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className={clsx("w-full relative", className)}>
      {/* Tab strip joining the panel */}
      <div className="relative inline-flex items-end">
        <div
          role="tablist"
          aria-label="Vehicle type"
          className="bg-white rounded-t-[16px] p-2 flex items-center gap-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={type === "bike"}
            onClick={() => handleTabChange("bike")}
            className={clsx(
              "h-12 px-6 rounded-[12px] text-sm font-semibold transition-colors select-none",
              type === "bike"
                ? "bg-(--ink) text-white"
                : "text-(--ink-soft) hover:text-(--ink)"
            )}
          >
            Bikes
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={type === "car"}
            onClick={() => handleTabChange("car")}
            className={clsx(
              "h-12 px-6 rounded-[12px] text-sm font-semibold transition-colors select-none",
              type === "car"
                ? "bg-(--ink) text-white"
                : "text-(--ink-soft) hover:text-(--ink)"
            )}
          >
            Cars
          </button>
        </div>
        {/* Concave fillet joining tab strip to the right */}
        <div className="hidden sm:block -ml-[0.5px] pb-0 leading-none">
          <ConcaveCorner />
        </div>
      </div>

      {/* Main search panel */}
      <form
        onSubmit={handleSearch}
        className={clsx(
          "bg-white rounded-[24px] shadow-[var(--shadow-panel)] border border-black/5",
          isHero ? "p-3 sm:p-4" : "p-3"
        )}
      >
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Three cells */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-(--line)">
            {/* Cell 1: Destination */}
            <div className="relative flex items-center gap-3 px-4 py-3 hover:bg-(--surface)/40 rounded-[16px] md:rounded-none transition-colors">
              <MapPin className="w-5 h-5 text-(--ink-soft) shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="block text-xs font-bold text-(--ink) uppercase tracking-wide">
                  Destination
                </span>
                <span className="block text-sm font-medium text-(--ink) truncate">
                  {selectedDestObj
                    ? `${selectedDestObj.name}, ${selectedDestObj.state}`
                    : "Choose a destination"}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-(--ink-soft) shrink-0 pointer-events-none" />

              {/* Native transparent select over cell */}
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                aria-label="Destination"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base"
              >
                <option value="">Select a destination</option>
                {availableDestinations.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}, {d.state}
                  </option>
                ))}
              </select>
            </div>

            {/* Cell 2: Pickup */}
            <div className="relative flex items-center gap-3 px-4 py-3 hover:bg-(--surface)/40 rounded-[16px] md:rounded-none transition-colors">
              {/* Pickup yellow dot - allowed accent location 2 */}
              <span className="w-3 h-3 rounded-full bg-[#FFC800] shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="block text-xs font-bold text-(--ink) uppercase tracking-wide">
                  Pickup
                </span>
                <span className="block text-sm font-medium text-(--ink) truncate">
                  {from ? formatDateTimeShort(from) : "Select date and time"}
                </span>
              </div>

              {/* Native transparent datetime-local input */}
              <input
                type="datetime-local"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                aria-label="Pickup date and time"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base"
              />
            </div>

            {/* Cell 3: Return */}
            <div className="relative flex items-center gap-3 px-4 py-3 hover:bg-(--surface)/40 rounded-[16px] md:rounded-none transition-colors">
              <Calendar className="w-5 h-5 text-(--ink-soft) shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="block text-xs font-bold text-(--ink) uppercase tracking-wide">
                  Return
                </span>
                <span className="block text-sm font-medium text-(--ink) truncate">
                  {to ? formatDateTimeShort(to) : "Select date and time"}
                </span>
              </div>

              {/* Native transparent datetime-local input */}
              <input
                type="datetime-local"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                aria-label="Return date and time"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base"
              />
            </div>
          </div>

          {/* Primary Submit Button */}
          <button
            type="submit"
            className={clsx(
              "inline-flex items-center justify-center gap-3 px-8 rounded-[14px] bg-(--brand) text-white font-semibold hover:bg-(--brand-dark) transition-colors select-none shrink-0",
              isHero ? "h-14 md:h-16 text-base" : "h-12 md:h-14 text-sm"
            )}
          >
            <span>Find vehicles</span>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>
        </div>
      </form>

      {/* Error message */}
      {error && (
        <p className="mt-2 text-xs font-medium text-(--negative) px-4">
          {error}
        </p>
      )}
    </div>
  );
}
