"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

interface PickupChecklistProps {
  bookingId: string;
}

export interface ChecklistState {
  chassis: boolean;
  registration: boolean;
  condition: boolean;
  documents: boolean;
}

export const DEFAULT_CHECKLIST_STATE: ChecklistState = {
  chassis: false,
  registration: false,
  condition: false,
  documents: false,
};

export function getChecklistStorageKey(bookingId: string): string {
  return `tw_pickup_checklist_${bookingId}`;
}

export function isChecklistComplete(state: ChecklistState): boolean {
  return state.chassis && state.registration && state.condition && state.documents;
}

export function PickupChecklist({ bookingId }: PickupChecklistProps) {
  const [checklist, setChecklist] = useState<ChecklistState>(DEFAULT_CHECKLIST_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  const storageKey = getChecklistStorageKey(bookingId);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          setChecklist(JSON.parse(stored));
        }
      } catch {
        // Ignore localStorage errors
      } finally {
        setIsLoaded(true);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [storageKey]);

  const handleToggle = (key: keyof ChecklistState) => {
    const updated = {
      ...checklist,
      [key]: !checklist[key],
    };
    setChecklist(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  if (!isLoaded) {
    return null;
  }

  const allChecked = isChecklistComplete(checklist);

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
            Safety and Verification
          </span>
          <h3 className="mt-1 text-xl font-bold text-(--ink)">
            Pickup Checklist
          </h3>
          <p className="mt-1 text-xs text-(--ink-soft)">
            Verify each item before accepting the keys. Your progress is saved on this device.
          </p>
        </div>
        {allChecked && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800 self-start sm:self-center">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Ready to accept
          </span>
        )}
      </div>

      <div className="mt-5 space-y-3">
        <label className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs cursor-pointer hover:bg-(--surface)/50 transition-colors">
          <Checkbox
            checked={checklist.chassis}
            onChange={() => handleToggle("chassis")}
            className="mt-0.5"
          />
          <div className="text-sm">
            <span className="font-bold text-(--ink)">
              Chassis number matches
            </span>
            <p className="text-xs text-(--ink-soft) mt-0.5">
              Inspect the chassis stamping on the vehicle frame against the details above.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs cursor-pointer hover:bg-(--surface)/50 transition-colors">
          <Checkbox
            checked={checklist.registration}
            onChange={() => handleToggle("registration")}
            className="mt-0.5"
          />
          <div className="text-sm">
            <span className="font-bold text-(--ink)">
              Registration number matches the number plate
            </span>
            <p className="text-xs text-(--ink-soft) mt-0.5">
              Ensure both front and rear plates match the vehicle registration number.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs cursor-pointer hover:bg-(--surface)/50 transition-colors">
          <Checkbox
            checked={checklist.condition}
            onChange={() => handleToggle("condition")}
            className="mt-0.5"
          />
          <div className="text-sm">
            <span className="font-bold text-(--ink)">
              Vehicle matches the photos and what was booked
            </span>
            <p className="text-xs text-(--ink-soft) mt-0.5">
              Confirm model, make, fuel type, and exterior condition match the listing.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs cursor-pointer hover:bg-(--surface)/50 transition-colors">
          <Checkbox
            checked={checklist.documents}
            onChange={() => handleToggle("documents")}
            className="mt-0.5"
          />
          <div className="text-sm">
            <span className="font-bold text-(--ink)">
              I have my government ID and driving license
            </span>
            <p className="text-xs text-(--ink-soft) mt-0.5">
              Physical original documents ready to present to the owner.
            </p>
          </div>
        </label>
      </div>

      {/* Warning and Report Link */}
      <div className="mt-5 rounded-[16px] bg-amber-50 border border-amber-200 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <p className="text-xs text-amber-900 leading-relaxed font-semibold">
              If something does not match, do not accept the vehicle. Report it here.
            </p>
          </div>

          <Link href={`/bookings/${bookingId}/issue`} className="shrink-0">
            <Button size="sm" variant="secondary" className="border-amber-300 bg-white text-amber-900 hover:bg-amber-100 text-xs">
              Report an Issue
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
