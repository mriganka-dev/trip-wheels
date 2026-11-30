import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Learn how Trip Wheels connects travelers with local bike and car owners through request-based booking and direct pickup payment.",
};

export default function HowItWorksPage() {
  return (
    <main className="py-12 md:py-16 min-h-screen">
      <Container>
        <div className="max-w-[720px] mx-auto">
          {/* Title block */}
          <div className="mb-10">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-(--ink) tracking-tight">
              How {APP_NAME} works
            </h1>
            <p className="mt-3 text-base sm:text-lg text-(--ink-soft) leading-relaxed">
              Find bikes and cars at your travel destination, request directly from verified local owners and rental shops, and pay at pickup.
            </p>
          </div>

          {/* Key Note Callout Card */}
          <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 mb-10">
            <h2 className="text-lg font-bold text-(--ink) tracking-tight">
              Pay at pickup, not online
            </h2>
            <p className="mt-2 text-sm text-(--ink-soft) leading-relaxed">
              We do not ask for credit card numbers or process advance payments online. You inspect the vehicle in person at handover and pay the owner directly with cash or UPI.
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-10">
            <section>
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-3">
                1. Pick your destination and dates
              </h2>
              <p className="text-base text-(--ink-soft) leading-relaxed">
                Enter your travel destination and specify your pickup and return dates. Browse available bikes and cars from verified local businesses and individual owners. Filter by vehicle type, transmission, fuel and distance to transit points.
              </p>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-3">
                2. Send a booking request
              </h2>
              <p className="text-base text-(--ink-soft) leading-relaxed">
                When you find a vehicle that fits your plan, submit a request. The owner receives immediate notification with your travel itinerary. Because vehicle availability can change locally, owners confirm each request individually.
              </p>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-3">
                3. The owner confirms your request
              </h2>
              <p className="text-base text-(--ink-soft) leading-relaxed">
                Once the owner accepts, you will receive full contact details, pickup directions and the confirmed booking voucher. If an owner is unable to fulfill the request, we suggest alternative available vehicles nearby immediately.
              </p>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-3">
                4. Meet, inspect and pay at pickup
              </h2>
              <p className="text-base text-(--ink-soft) leading-relaxed">
                Meet the owner at the scheduled pickup location. Check the vehicle condition, review existing odometer and fuel levels, and present your physical driving license and government ID proof. Once satisfied, complete payment directly to the owner.
              </p>
            </section>
          </div>

          {/* Documents Reminder Callout */}
          <div className="mt-12 rounded-[24px] bg-(--surface) p-6 sm:p-8">
            <h3 className="text-base font-bold text-(--ink) tracking-tight mb-3">
              Required documents at handover
            </h3>
            <ul className="space-y-2 text-sm text-(--ink-soft)">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-(--brand) shrink-0" />
                <span>Original valid Indian driving license</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-(--brand) shrink-0" />
                <span>Original government ID proof (Aadhaar, Voter ID or Passport)</span>
              </li>
            </ul>
            <p className="mt-4 text-xs text-(--ink-soft)">
              Owners reserve the right to decline handover if physical documents cannot be verified.
            </p>
          </div>

          {/* Bottom Action */}
          <div className="mt-12 pt-8 border-t border-(--line) flex items-center justify-between">
            <Link
              href="/destinations"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-(--brand) text-white font-semibold text-sm hover:bg-(--brand-dark) transition-colors"
            >
              <span>Explore destinations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/help"
              className="text-sm font-semibold text-(--ink-soft) hover:text-(--ink)"
            >
              Have questions? Read FAQ
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
