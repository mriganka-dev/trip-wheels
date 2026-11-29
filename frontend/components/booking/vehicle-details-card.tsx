import React from "react";
import type { BookingVehicleConfirmation } from "@/types/booking";
import type { Vehicle } from "@/types/vehicle";
import { Info } from "lucide-react";

interface VehicleDetailsCardProps {
  vehicle: Vehicle;
  assignedVehicle?: Vehicle;
  confirmation?: BookingVehicleConfirmation;
}

export function VehicleDetailsCard({
  vehicle,
  assignedVehicle,
  confirmation,
}: VehicleDetailsCardProps) {
  const isConfirmed = Boolean(confirmation?.confirmedAt);
  const activeVehicle = assignedVehicle || vehicle;

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
        Vehicle Allocation
      </span>
      <h3 className="mt-1 text-xl font-bold text-(--ink)">
        {activeVehicle.brand} {activeVehicle.model} ({activeVehicle.year})
      </h3>

      {isConfirmed ? (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[16px] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
                Registration Number
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-(--ink)">
                {confirmation?.registrationNumber || "On document"}
              </p>
            </div>

            <div className="rounded-[16px] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
                Chassis Number
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-(--ink)">
                {confirmation?.chassisNumber || "On document"}
              </p>
            </div>

            <div className="rounded-[16px] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
                Color
              </p>
              <p className="mt-1 text-sm font-bold text-(--ink) capitalize">
                {confirmation?.color || "Standard"}
              </p>
            </div>
          </div>

          {confirmation?.notes && (
            <div className="rounded-[16px] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
                Owner Vehicle Notes
              </p>
              <p className="mt-1 text-xs text-(--ink) leading-relaxed">
                {confirmation.notes}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5 rounded-[16px] bg-white p-5 shadow-2xs">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 shrink-0 text-(--brand) mt-0.5" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-(--ink-soft)">
                Exact Vehicle Allocation
              </p>
              <p className="mt-1 text-xs text-(--ink) leading-relaxed">
                The owner confirms the exact vehicle about 24 hours before pickup. We will notify you.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
