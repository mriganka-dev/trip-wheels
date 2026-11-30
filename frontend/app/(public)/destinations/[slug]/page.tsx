import React from "react";
import fs from "fs";
import path from "path";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  serverGetDestinationBySlug,
  serverGetActiveDestinations,
} from "@/lib/api/destinations";
import { getComingWeekendDates } from "@/lib/format";
import { Container } from "@/components/layout/container";
import { Header } from "@/components/layout/header";
import { SearchPanel } from "@/components/search/search-panel";
import { ArrowRight, MapPin } from "lucide-react";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const destination = await serverGetDestinationBySlug(slug);
    return {
      title: `Bike and car rental in ${destination.name}`,
      description: `Rent bikes and cars in ${destination.name}, ${destination.state}. Request vehicles from verified local shops and owners with direct payment at pickup.`,
    };
  } catch {
    return {
      title: "Destination not found",
    };
  }
}

export default async function DestinationPage({
  params,
}: DestinationPageProps) {
  const { slug } = await params;

  let destination;
  let allDestinations = [];

  try {
    [destination, allDestinations] = await Promise.all([
      serverGetDestinationBySlug(slug),
      serverGetActiveDestinations(),
    ]);
  } catch {
    notFound();
  }

  // Check if real photo was supplied on disk
  const photoPath = path.join(
    process.cwd(),
    "public",
    "images",
    "destinations",
    `${destination.slug}.jpg`
  );
  const hasPhoto = fs.existsSync(photoPath);

  const weekend = getComingWeekendDates();
  const weekendSearchHref = `/search?destination=${destination.slug}&from=${encodeURIComponent(
    weekend.from
  )}&to=${encodeURIComponent(weekend.to)}`;

  return (
    <main className="w-full pb-20">
      {/* Destination Hero (shorter variant, about 440 px on desktop) */}
      <section className="relative w-full pt-4 px-4 sm:px-6 mb-24 md:mb-28">
        <div className="relative w-full rounded-[32px] overflow-hidden min-h-[400px] md:min-h-[440px] flex flex-col justify-between bg-(--brand)">
          {/* Photo if available */}
          {hasPhoto && (
            <>
              <Image
                src={`/images/destinations/${destination.slug}.jpg`}
                alt={`${destination.name}, ${destination.state}`}
                fill
                priority
                className="object-cover object-center select-none"
                sizes="100vw"
              />
              {/* Flat dark overlay for text contrast */}
              <div className="absolute inset-0 bg-black/30 pointer-events-none" />
            </>
          )}

          {/* Header inside hero container */}
          <div className="relative z-10 w-full">
            <Header variant="hero" />
          </div>

          {/* Title and State */}
          <div className="relative z-10 w-full py-8 md:py-12">
            <Container>
              <div className="max-w-[720px]">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
                  Bike and car rental in {destination.name}
                </h1>
                <p className="mt-2 text-lg sm:text-xl font-medium text-white/90">
                  {destination.state}
                </p>
              </div>
            </Container>
          </div>

          {/* Space for SearchPanel to straddle */}
          <div className="h-16" />
        </div>

        {/* Search panel straddling the bottom edge */}
        <div className="relative -mt-20 md:-mt-24 z-20">
          <Container>
            <SearchPanel
              mode="hero"
              initialDestination={destination.slug}
              destinations={allDestinations}
            />
          </Container>
        </div>
      </section>

      {/* Destination Highlights & Quick Action */}
      <section className="py-8">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-xl sm:text-2xl font-bold text-(--ink) tracking-tight">
              Popular landmarks and pickup zones
            </h2>
            <p className="mt-2 text-sm text-(--ink-soft) leading-relaxed">
              Verified local owners and rental shops in {destination.name} provide convenient vehicle handover near key transit hubs and tourist attractions.
            </p>

            {/* Landmarks as pills */}
            {destination.landmarks && destination.landmarks.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {destination.landmarks.map((landmark) => (
                  <span
                    key={landmark.name}
                    className="inline-flex items-center gap-1.5 rounded-full bg-(--surface) px-4 py-2 text-xs font-semibold text-(--ink)"
                  >
                    <MapPin className="w-3.5 h-3.5 text-(--brand) shrink-0" />
                    <span>{landmark.name}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Weekend CTA button */}
            <div className="mt-8">
              <Link
                href={weekendSearchHref}
                className="inline-flex items-center gap-3 h-12 px-6 rounded-full bg-(--brand) text-white font-semibold text-sm hover:bg-(--brand-dark) transition-colors select-none"
              >
                <span>See vehicles for this weekend</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
