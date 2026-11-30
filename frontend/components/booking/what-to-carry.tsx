import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

export function WhatToCarry() {
  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
        Pickup Requirements
      </span>
      <h3 className="mt-1 text-xl font-bold text-(--ink)">
        What to Carry to Pickup
      </h3>
      <p className="mt-1 text-xs text-(--ink-soft)">
        The vehicle cannot be handed over without in-person verification of your original documents.
      </p>

      <ul className="mt-5 space-y-3 text-sm text-(--ink)" role="list">
        <li className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-(--brand) mt-0.5" />
          <div>
            <span className="font-bold text-(--ink)">Original Government Photo ID</span>
            <p className="text-xs text-(--ink-soft) mt-0.5">Aadhaar card, Passport, or Voter ID card.</p>
          </div>
        </li>

        <li className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-(--brand) mt-0.5" />
          <div>
            <span className="font-bold text-(--ink)">Original Valid Driving License</span>
            <p className="text-xs text-(--ink-soft) mt-0.5">Valid for the category of vehicle you have booked (bike or car).</p>
          </div>
        </li>
      </ul>

      <div className="mt-5 rounded-[16px] bg-(--surface-dark)/60 p-4 text-xs text-(--ink-soft)">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-(--ink) mt-0.5" />
          <p>
            <strong className="font-bold text-(--ink)">Important: </strong>
            The owner can refuse handover without valid original documents. Digital photos or photocopies may not be accepted.
          </p>
        </div>
      </div>
    </div>
  );
}
