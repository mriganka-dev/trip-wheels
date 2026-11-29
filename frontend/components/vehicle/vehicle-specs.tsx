import React from "react";
import type { Vehicle } from "@/types/vehicle";
import { formatDurationHours } from "@/lib/format";
import clsx from "clsx";

export interface VehicleSpecsProps {
  vehicle: Vehicle;
  className?: string;
}

export function VehicleSpecs({ vehicle, className }: VehicleSpecsProps) {
  const specs = [
    { label: "Vehicle type", value: vehicle.type.toUpperCase() },
    { label: "Transmission", value: vehicle.transmission.toUpperCase() },
    { label: "Fuel type", value: vehicle.fuelType.toUpperCase() },
    {
      label: vehicle.type === "car" ? "Seating capacity" : "Engine capacity",
      value:
        vehicle.type === "car"
          ? vehicle.seats
            ? `${vehicle.seats} seats`
            : "5 seats"
          : vehicle.engineCapacity
          ? `${vehicle.engineCapacity} cc`
          : "Standard",
    },
    { label: "Model year", value: String(vehicle.year) },
    { label: "Color", value: vehicle.color || "Standard" },
    {
      label: "Minimum rental",
      value: formatDurationHours(vehicle.minRentalHours || 6),
    },
    {
      label: "Free cancellation",
      value: vehicle.freeCancellationHours
        ? `Up to ${vehicle.freeCancellationHours} hours before pickup`
        : "Up to 6 hours before pickup",
    },
  ];

  return (
    <div className={clsx("rounded-[24px] bg-(--surface) p-6 sm:p-8", className)}>
      <h2 className="text-xl font-bold text-(--ink) tracking-tight mb-4">
        Vehicle specifications
      </h2>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
        {specs.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between py-2.5 border-b border-(--line)"
          >
            <dt className="text-(--ink-soft) font-medium">{item.label}</dt>
            <dd className="text-(--ink) font-semibold text-right">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
