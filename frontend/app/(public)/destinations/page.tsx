import React from "react";
import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import { serverGetActiveDestinations } from "@/lib/api/destinations";
import { Container } from "@/components/layout/container";
import { DestinationCard } from "@/components/home/destination-card";
import type { Destination } from "@/types/destination";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Browse travel destinations across India with verified bike and car rentals.",
};

export default async function DestinationsIndexPage() {
  let destinations: Destination[] = [];
  try {
    destinations = await serverGetActiveDestinations();
  } catch {
    destinations = [];
  }

  const destinationsWithPhotos = destinations.map((d) => {
    const photoPath = path.join(
      process.cwd(),
      "public",
      "images",
      "destinations",
      `${d.slug}.jpg`
    );
    return {
      destination: d,
      hasPhoto: fs.existsSync(photoPath),
    };
  });

  return (
    <main className="py-12 md:py-16 min-h-screen">
      <Container>
        <div className="mb-10 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-(--ink) tracking-tight">
            Travel destinations
          </h1>
          <p className="mt-3 text-base text-(--ink-soft) leading-relaxed">
            Find bikes and cars in popular travel spots. Choose a destination to see available vehicles and pickup points.
          </p>
        </div>

        {destinationsWithPhotos.length === 0 ? (
          <div className="rounded-[24px] bg-(--surface) p-8 text-center text-sm text-(--ink-soft)">
            No active destinations currently available. Please check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinationsWithPhotos.map(({ destination, hasPhoto }) => (
              <DestinationCard
                key={destination._id}
                destination={destination}
                hasPhoto={hasPhoto}
              />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
