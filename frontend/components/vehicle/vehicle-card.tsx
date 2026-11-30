import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Rating } from "@/components/ui/rating";
import { formatCurrency } from "@/lib/format";
import type { Vehicle } from "@/types/vehicle";
import { MapPin } from "lucide-react";
import clsx from "clsx";

export interface VehicleCardProps {
  vehicle: Vehicle;
  from?: string;
  to?: string;
  className?: string;
}

export function VehicleCard({
  vehicle,
  from,
  to,
  className,
}: VehicleCardProps) {
  const primaryImage =
    vehicle.images?.find((img) => img.isPrimary)?.url ||
    vehicle.images?.[0]?.url;

  const queryParams = new URLSearchParams();
  if (from) queryParams.set("from", from);
  if (to) queryParams.set("to", to);
  const queryString = queryParams.toString();
  const href = `/vehicles/${vehicle._id}${queryString ? `?${queryString}` : ""}`;

  const pickupLocation =
    vehicle.pickup?.landmark ||
    vehicle.pickup?.approximateArea ||
    (typeof vehicle.destination === "object" ? vehicle.destination.name : "Pickup available");

  return (
    <Link
      href={href}
      className={clsx(
        "group flex flex-col justify-between rounded-[24px] bg-(--surface) p-4 transition-colors hover:bg-(--surface-dark)/60 select-none",
        className
      )}
    >
      <div>
        {/* Photo 4:3, radius 16 px */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-(--surface-dark)">
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={`${vehicle.brand} ${vehicle.model}`}
              fill
              unoptimized
              className="object-cover transition-transform duration-300 group-hover:scale-102"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-(--ink-soft)">
              Photo not available
            </div>
          )}
        </div>

        {/* Vehicle Information */}
        <div className="mt-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-(--ink) tracking-tight group-hover:text-(--brand) transition-colors">
              {vehicle.brand} {vehicle.model}
            </h3>
            {vehicle.year && (
              <span className="text-xs font-semibold text-(--ink-soft)">
                {vehicle.year}
              </span>
            )}
          </div>

          {/* Type, transmission, fuel pills */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-(--ink) capitalize shadow-2xs">
              {vehicle.type}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-(--ink) capitalize shadow-2xs">
              {vehicle.transmission}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-(--ink) capitalize shadow-2xs">
              {vehicle.fuelType}
            </span>
          </div>

          {/* Owner row with Verified pill */}
          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-(--ink-soft)">
            <div className="flex items-center gap-2 truncate">
              <span className="truncate font-medium text-(--ink)">
                {vehicle.publisher?.fullName || "Verified Owner"}
              </span>
              <span className="rounded-full bg-(--brand-tint) px-2 py-0.5 text-[11px] font-semibold text-(--brand)">
                Verified
              </span>
            </div>

            {/* Rating stars in accent colour (#FFC800) */}
            {typeof vehicle.ratingAvg === "number" && vehicle.ratingAvg > 0 && (
              <Rating score={vehicle.ratingAvg} count={vehicle.ratingCount} size="sm" />
            )}
          </div>

          {/* Pickup area */}
          <div className="mt-2 flex items-center gap-1 text-xs text-(--ink-soft)">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{pickupLocation}</span>
          </div>
        </div>
      </div>

      {/* Price row */}
      <div className="mt-4 pt-3 border-t border-(--line) flex items-baseline justify-between">
        <div>
          <span className="text-lg font-extrabold text-(--ink)">
            {formatCurrency(vehicle.pricing.perDay)}
          </span>
          <span className="text-xs font-medium text-(--ink-soft)"> / day</span>
        </div>

        {vehicle.pricing.perHour ? (
          <span className="text-xs font-medium text-(--ink-soft)">
            {formatCurrency(vehicle.pricing.perHour)} / hr
          </span>
        ) : null}
      </div>
    </Link>
  );
}
