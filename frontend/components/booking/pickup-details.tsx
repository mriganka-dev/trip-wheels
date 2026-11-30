"use client";

import React from "react";
import type { BookingPickupDetails } from "@/types/booking";
import { Map } from "@/components/maps/map";
import { ExternalLink, MapPin } from "lucide-react";

interface PickupDetailsProps {
  pickup: BookingPickupDetails;
}

export function PickupDetails({ pickup }: PickupDetailsProps) {
  const isFixed = pickup.mode === "fixed";
  const coordinates = pickup.location?.coordinates;
  const hasCoordinates =
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    typeof coordinates[0] === "number" &&
    typeof coordinates[1] === "number";

  const lng = hasCoordinates ? coordinates[0] : 0;
  const lat = hasCoordinates ? coordinates[1] : 0;

  const directionsUrl = hasCoordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    : null;

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
            Pickup Details
          </span>
          <h3 className="mt-1 text-xl font-bold text-(--ink)">
            {isFixed ? "Station Pickup" : "Doorstep / Flexible Pickup"}
          </h3>
        </div>
        {directionsUrl && (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-(--brand) hover:underline"
          >
            <span>Get directions</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {isFixed ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-[16px] bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
              Address
            </p>
            <p className="mt-1 text-sm font-semibold text-(--ink)">
              {pickup.address || "Address will be provided by the agent."}
            </p>
            {pickup.landmark && (
              <p className="mt-1 text-xs text-(--ink-soft)">
                Landmark: {pickup.landmark}
              </p>
            )}
          </div>

          {hasCoordinates && (
            <div className="overflow-hidden rounded-[16px] border border-(--line)">
              <Map
                latitude={lat}
                longitude={lng}
                label={pickup.address || "Pickup Location"}
                className="h-56 w-full"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {pickup.finalizedAt && hasCoordinates ? (
            <>
              <div className="rounded-[16px] bg-white p-4 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
                  Agreed Pickup Point
                </p>
                <p className="mt-1 text-sm font-semibold text-(--ink)">{pickup.address}</p>
                {pickup.landmark && (
                  <p className="mt-1 text-xs text-(--ink-soft)">
                    Near {pickup.landmark}
                  </p>
                )}
              </div>

              <div className="overflow-hidden rounded-[16px] border border-(--line)">
                <Map
                  latitude={lat}
                  longitude={lng}
                  label={pickup.address || "Pickup Location"}
                  className="h-56 w-full"
                />
              </div>
            </>
          ) : (
            <div className="rounded-[16px] bg-white p-5 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-(--brand-tint) p-2 text-(--brand) shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
                    Approximate Area
                  </p>
                  <p className="mt-1 text-sm font-bold text-(--ink)">
                    {pickup.approximateArea || "Local destination area"}
                  </p>
                  <p className="mt-2 text-xs text-(--ink-soft) leading-relaxed">
                    The owner will agree the exact pickup point with you. Call them on the number above.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
