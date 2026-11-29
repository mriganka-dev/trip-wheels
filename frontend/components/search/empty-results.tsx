import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { SearchSuggestions } from "@/types/vehicle";

export interface EmptyResultsProps {
  destinationName: string;
  suggestions?: SearchSuggestions;
  from?: string;
  to?: string;
  onResetFilters: () => void;
}

export function EmptyResults({
  destinationName,
  suggestions,
  from,
  to,
  onResetFilters,
}: EmptyResultsProps) {
  const nearby = suggestions?.nearbyDestinations || [];
  const joytripsUrl =
    suggestions?.joytrips?.url ||
    `https://joytrips.in/destinations/${encodeURIComponent(destinationName.toLowerCase())}`;

  return (
    <div className="rounded-[24px] bg-(--surface) p-8 sm:p-12 text-center max-w-2xl mx-auto">
      <h3 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight">
        No vehicles match your search
      </h3>
      <p className="mt-2 text-sm text-(--ink-soft) leading-relaxed max-w-md mx-auto">
        There are no available bikes or cars matching these filters in {destinationName}. Try changing your dates or clearing filters.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onResetFilters}
          className="h-11 px-6 rounded-full bg-(--brand) text-white text-xs font-semibold hover:bg-(--brand-dark) transition-colors"
        >
          Clear all filters
        </button>
      </div>

      {/* Suggestions: Nearby destinations */}
      {nearby.length > 0 && (
        <div className="mt-8 pt-6 border-t border-(--line)">
          <h4 className="text-xs font-bold uppercase tracking-wider text-(--ink-soft) mb-3">
            Nearby destinations with available vehicles
          </h4>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {nearby.map((dest) => {
              const query = new URLSearchParams({ destination: dest.slug });
              if (from) query.set("from", from);
              if (to) query.set("to", to);

              return (
                <Link
                  key={dest.slug}
                  href={`/search?${query.toString()}`}
                  className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-(--ink) hover:bg-(--brand) hover:text-white transition-colors shadow-2xs"
                >
                  {dest.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* JoyTrips link */}
      <div className="mt-6 pt-4 border-t border-(--line) text-xs text-(--ink-soft)">
        <span>Looking for other trips near {destinationName}? </span>
        <a
          href={joytripsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-(--brand) hover:underline inline-flex items-center gap-1"
        >
          <span>See ideas on JoyTrips</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
