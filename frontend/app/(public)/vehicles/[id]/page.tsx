import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { serverGetVehicleDetail } from "@/lib/api/vehicles";
import { formatCurrency } from "@/lib/format";
import { Container } from "@/components/layout/container";
import { VehicleGallery } from "@/components/vehicle/vehicle-gallery";
import { VehicleSpecs } from "@/components/vehicle/vehicle-specs";
import { VehicleReviews } from "@/components/vehicle/vehicle-reviews";
import { BookingPanel } from "@/components/vehicle/booking-panel";
import { Rating } from "@/components/ui/rating";
import { Map } from "@/components/maps/map";
import {
  MapPin,
  ExternalLink,
  ShieldCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";

interface VehiclePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}

export async function generateMetadata({
  params,
}: VehiclePageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const vehicle = await serverGetVehicleDetail(id);
    const destName =
      typeof vehicle.destination === "object"
        ? vehicle.destination.name
        : "Destination";

    return {
      title: `${vehicle.brand} ${vehicle.model} for rent in ${destName}`,
      description: `Rent a ${vehicle.year} ${vehicle.brand} ${vehicle.model} (${vehicle.type}) in ${destName} starting at ${formatCurrency(
        vehicle.pricing.perDay
      )} per day. Verified owner with direct payment at vehicle pickup.`,
    };
  } catch {
    return {
      title: "Vehicle details",
    };
  }
}

export default async function VehicleDetailPage({
  params,
  searchParams,
}: VehiclePageProps) {
  const { id } = await params;
  const { from, to } = await searchParams;

  let vehicle;
  try {
    vehicle = await serverGetVehicleDetail(id);
  } catch {
    notFound();
  }

  const destinationName =
    typeof vehicle.destination === "object"
      ? vehicle.destination.name
      : "Destination";
  const destinationSlug =
    typeof vehicle.destination === "object" ? vehicle.destination.slug : "";

  const isAgent = vehicle.publisherProfile?.publisherType === "agent";
  const publisherName = vehicle.publisher?.fullName || "Verified Owner";
  const hasRating =
    typeof vehicle.ratingAvg === "number" && vehicle.ratingAvg > 0;

  // Extract coordinates for agent pickup map if present
  let mapCoords: { lat: number; lng: number } | null = null;
  const coords = (
    vehicle.pickup as { location?: { coordinates?: [number, number] } }
  )?.location?.coordinates;
  if (coords && Array.isArray(coords) && coords.length === 2) {
    mapCoords = { lat: coords[1], lng: coords[0] };
  }

  const pickupAddress =
    vehicle.pickup?.address ||
    vehicle.publisherProfile?.agentPickup?.address ||
    "Pickup point in destination";

  const directionsUrl = mapCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${mapCoords.lat},${mapCoords.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${pickupAddress}, ${destinationName}`
      )}`;

  // Structured Data (JSON-LD)
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${vehicle.brand} ${vehicle.model} (${vehicle.year})`,
    description: `${vehicle.type.toUpperCase()} rental in ${destinationName}`,
    image: vehicle.images?.[0]?.url,
    offers: {
      "@type": "Offer",
      price: vehicle.pricing.perDay,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <main className="py-8 sm:py-12 min-h-screen pb-24 lg:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <Container>
        {/* Breadcrumb path */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs font-semibold text-(--ink-soft)"
        >
          <Link href="/" className="hover:text-(--ink)">
            Home
          </Link>
          <span>/</span>
          {destinationSlug ? (
            <>
              <Link
                href={`/destinations/${destinationSlug}`}
                className="hover:text-(--ink)"
              >
                {destinationName}
              </Link>
              <span>/</span>
            </>
          ) : null}
          <span className="text-(--ink) truncate">
            {vehicle.brand} {vehicle.model}
          </span>
        </nav>

        {/* 1. Large Rounded Gallery (radius 24 px) at the top */}
        <div className="mb-10">
          <VehicleGallery
            images={vehicle.images}
            title={`${vehicle.brand} ${vehicle.model}`}
          />
        </div>

        {/* Two columns on desktop: Details on Left, Booking Panel on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (7 cols): Details */}
          <div className="lg:col-span-7 space-y-10">
            {/* 2. Title Block */}
            <div>
              {/* Pills row: type, transmission, fuel, Verified status */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="rounded-full bg-(--surface) px-3 py-1 text-xs font-bold text-(--ink) uppercase">
                  {vehicle.type}
                </span>
                <span className="rounded-full bg-(--surface) px-3 py-1 text-xs font-bold text-(--ink) capitalize">
                  {vehicle.transmission}
                </span>
                <span className="rounded-full bg-(--surface) px-3 py-1 text-xs font-bold text-(--ink) capitalize">
                  {vehicle.fuelType}
                </span>
                <span className="rounded-full bg-(--brand-tint) px-3 py-1 text-xs font-bold text-(--brand)">
                  Verified {isAgent ? "Rental Shop" : "Owner"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-(--ink) tracking-tight">
                {vehicle.brand} {vehicle.model} ({vehicle.year})
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-(--ink-soft)">
                <div className="flex items-center gap-1.5 font-semibold text-(--ink)">
                  <ShieldCheck className="w-4 h-4 text-(--brand)" />
                  <span>{publisherName}</span>
                </div>

                {hasRating && (
                  <Rating
                    score={vehicle.ratingAvg || 0}
                    count={vehicle.ratingCount}
                    size="sm"
                  />
                )}

                {vehicle.tripsCompleted ? (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-(--ink-soft)" />
                    <span>{vehicle.tripsCompleted} trips completed</span>
                  </div>
                ) : null}

                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-(--ink-soft)" />
                  <span>{destinationName}</span>
                </div>
              </div>
            </div>

            {/* 3. Specifications */}
            <VehicleSpecs vehicle={vehicle} />

            {/* 4. Pricing & Direct Payment Note */}
            <section className="pt-6 border-t border-(--line)">
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-4">
                Rental pricing & payment
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="p-5 rounded-[20px] bg-(--surface)">
                  <span className="text-xs font-medium text-(--ink-soft) block">
                    Daily rate
                  </span>
                  <span className="text-3xl font-extrabold text-(--ink) mt-1 block">
                    {formatCurrency(vehicle.pricing.perDay)}
                  </span>
                  <span className="text-xs text-(--ink-soft)">per 24 hours</span>
                </div>

                {vehicle.pricing.perHour ? (
                  <div className="p-5 rounded-[20px] bg-(--surface)">
                    <span className="text-xs font-medium text-(--ink-soft) block">
                      Hourly rate
                    </span>
                    <span className="text-3xl font-extrabold text-(--ink) mt-1 block">
                      {formatCurrency(vehicle.pricing.perHour)}
                    </span>
                    <span className="text-xs text-(--ink-soft)">per hour</span>
                  </div>
                ) : null}
              </div>

              {vehicle.pricing.deposit ? (
                <p className="text-sm text-(--ink-soft) mb-3">
                  <strong>Security deposit:</strong> {formatCurrency(vehicle.pricing.deposit)} (refundable upon return in original condition).
                </p>
              ) : null}

              <div className="rounded-[20px] bg-(--surface) p-5 text-sm text-(--ink) leading-relaxed">
                <strong>Pay at pickup:</strong> You pay the owner directly at pickup. There is no online payment on this site.
              </div>
            </section>

            {/* 5. What to Carry */}
            <section className="pt-6 border-t border-(--line)">
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-3">
                What to carry to pickup
              </h2>
              <ul className="space-y-2.5 text-sm text-(--ink) mb-3">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-(--brand) shrink-0" />
                  <span><strong>Original valid driving license</strong> for this vehicle category (mandatory)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-(--brand) shrink-0" />
                  <span><strong>Original government ID proof</strong> (Aadhaar, Voter ID or Passport)</span>
                </li>
                {vehicle.pricing.deposit ? (
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-(--brand) shrink-0" />
                    <span>Refundable security deposit of {formatCurrency(vehicle.pricing.deposit)} (cash or UPI)</span>
                  </li>
                ) : null}
              </ul>
              <p className="text-xs font-semibold text-(--negative)">
                The owner can refuse vehicle handover without these physical original documents.
              </p>
            </section>

            {/* 6. Cancellation Policy */}
            <section className="pt-6 border-t border-(--line)">
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-2">
                Cancellation policy
              </h2>
              <p className="text-sm text-(--ink-soft) leading-relaxed">
                {vehicle.freeCancellationHours
                  ? `Free cancellation up to ${vehicle.freeCancellationHours} hours before the scheduled pickup time.`
                  : "Free cancellation up to 6 hours before the scheduled pickup time."}{" "}
                You can cancel directly from your My Bookings dashboard without penalty.
              </p>
            </section>

            {/* 7. Pickup Location */}
            <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8">
              <h2 className="text-xl font-bold text-(--ink) tracking-tight mb-3">
                Pickup location
              </h2>

              {isAgent ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-(--ink-soft) block">
                      Rental shop address
                    </span>
                    <span className="text-base font-bold text-(--ink) block mt-0.5">
                      {pickupAddress}
                    </span>
                    {vehicle.pickup?.landmark ? (
                      <span className="text-xs text-(--ink-soft) block mt-1">
                        Landmark: {vehicle.pickup.landmark}
                      </span>
                    ) : null}
                  </div>

                  {mapCoords ? (
                    <div className="rounded-[16px] overflow-hidden">
                      <Map
                        latitude={mapCoords.lat}
                        longitude={mapCoords.lng}
                        label={pickupAddress}
                      />
                    </div>
                  ) : null}

                  <div>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--brand) hover:underline"
                    >
                      <span>Get directions on Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-(--ink-soft) leading-relaxed">
                  <p>
                    <strong className="text-(--ink)">Approximate area:</strong>{" "}
                    {vehicle.pickup?.approximateArea || `${destinationName} area`}
                  </p>
                  <p className="text-xs text-(--ink-soft) bg-white p-4 rounded-[16px]">
                    The exact pickup point is agreed with the owner after your booking is confirmed.
                  </p>
                </div>
              )}
            </div>

            {/* 8. About the Owner */}
            <section className="pt-6 border-t border-(--line)">
              <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight mb-4">
                About the owner
              </h2>
              <div className="p-6 rounded-[20px] bg-(--surface) flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-(--ink)">
                      {publisherName}
                    </span>
                    <span className="rounded-full bg-(--brand-tint) px-2.5 py-0.5 text-xs font-semibold text-(--brand)">
                      Verified
                    </span>
                  </div>
                  <span className="text-xs text-(--ink-soft) block mt-1">
                    {isAgent ? "Local Rental Shop" : "Individual Owner"} in {destinationName}
                  </span>
                </div>

                <div className="flex items-center gap-6 text-xs text-(--ink-soft)">
                  {vehicle.publisherProfile?.reliability?.score ? (
                    <div>
                      <span className="text-[11px] text-(--ink-soft) block">
                        Reliability
                      </span>
                      <span className="font-bold text-base text-(--brand)">
                        {vehicle.publisherProfile.reliability.score}%
                      </span>
                    </div>
                  ) : null}

                  {vehicle.tripsCompleted ? (
                    <div>
                      <span className="text-[11px] text-(--ink-soft) block">
                        Trips
                      </span>
                      <span className="font-bold text-base text-(--ink)">
                        {vehicle.tripsCompleted}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            </section>

            {/* 9. Reviews Section */}
            <VehicleReviews
              vehicleId={vehicle._id}
              ratingAvg={vehicle.ratingAvg}
              ratingCount={vehicle.ratingCount}
            />
          </div>

          {/* Right Column (5 cols): Sticky Booking Panel */}
          <div className="lg:col-span-5">
            <BookingPanel
              vehicle={vehicle}
              initialFrom={from}
              initialTo={to}
            />
          </div>
        </div>
      </Container>
    </main>
  );
}
