import React from "react";
import fs from "fs";
import path from "path";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Hero } from "@/components/home/hero";
import { DestinationCard } from "@/components/home/destination-card";
import { serverGetActiveDestinations } from "@/lib/api/destinations";
import type { Destination } from "@/types/destination";

export default async function HomePage() {
  let destinations: Destination[] = [];
  try {
    destinations = await serverGetActiveDestinations();
  } catch {
    destinations = [];
  }

  // Check hero photo existence
  const heroPhotoPath = path.join(process.cwd(), "public", "images", "hero", "hero.jpg");
  const hasHeroPhoto = fs.existsSync(heroPhotoPath);

  // Check destination photos on disk
  const destinationsWithPhotos = destinations.slice(0, 8).map((d) => {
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
    <main className="w-full pb-20">
      {/* 1. Hero with search panel */}
      <Hero hasPhoto={hasHeroPhoto} destinations={destinations} />

      {/* 2. Destinations Section */}
      <section className="py-12 md:py-16">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-(--ink) tracking-tight">
                Pick a destination, see what is available
              </h2>
              <p className="mt-2 text-base text-(--ink-soft)">
                Bikes and cars listed by verified rental shops and local owners.
              </p>
            </div>

            <Link
              href="/destinations"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--brand) hover:underline select-none shrink-0"
            >
              <span>All destinations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {destinationsWithPhotos.length === 0 ? (
            <div className="rounded-[24px] bg-(--surface) p-8 text-center text-sm text-(--ink-soft)">
              Connecting to destinations database...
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
      </section>

      {/* 3. How Booking Works: Two Column Section */}
      <section className="py-12 md:py-20 border-t border-(--line)">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            {/* Left Column: Heading and one sentence */}
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-(--brand)">
                Booking Process
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-(--ink) tracking-tight">
                How booking works
              </h2>
              <p className="mt-4 text-base text-(--ink-soft) leading-relaxed">
                You send a request directly to the vehicle owner and pay them in person at pickup.
              </p>
            </div>

            {/* Right Column: One surface card containing 4 steps */}
            <div className="lg:col-span-7">
              <div className="rounded-[24px] bg-(--surface) p-6 sm:p-10 divide-y divide-(--line)">
                {/* Step 1 */}
                <div className="pb-8 flex gap-6 items-start">
                  <span className="text-4xl sm:text-5xl font-extrabold text-(--ink) tracking-tighter shrink-0 select-none">
                    01
                  </span>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-(--ink) tracking-tight">
                      Search by destination and dates
                    </h3>
                    <p className="mt-2 text-sm text-(--ink-soft) leading-relaxed">
                      Choose where you are going and when you need the vehicle. Compare bike and car options from local rental businesses and individuals.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="py-8 flex gap-6 items-start">
                  <span className="text-4xl sm:text-5xl font-extrabold text-(--ink) tracking-tighter shrink-0 select-none">
                    02
                  </span>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-(--ink) tracking-tight">
                      Send a booking request
                    </h3>
                    <p className="mt-2 text-sm text-(--ink-soft) leading-relaxed">
                      Pick your vehicle and submit your travel dates. No advance card payment is charged. The owner receives your request immediately.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="py-8 flex gap-6 items-start">
                  <span className="text-4xl sm:text-5xl font-extrabold text-(--ink) tracking-tighter shrink-0 select-none">
                    03
                  </span>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-(--ink) tracking-tight">
                      Owner confirms your trip
                    </h3>
                    <p className="mt-2 text-sm text-(--ink-soft) leading-relaxed">
                      The owner accepts your booking and shares the exact handover location. You receive live updates on your booking status.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="pt-8 flex gap-6 items-start">
                  <span className="text-4xl sm:text-5xl font-extrabold text-(--ink) tracking-tighter shrink-0 select-none">
                    04
                  </span>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-(--ink) tracking-tight">
                      Pick up and pay the owner directly
                    </h3>
                    <p className="mt-2 text-sm text-(--ink-soft) leading-relaxed">
                      Inspect the vehicle in person, show your physical driving license and government ID, and pay the owner directly with cash or UPI.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. What to Carry: Flat Brand Rounded Panel */}
      <section className="py-10 md:py-16">
        <Container>
          <div className="rounded-[32px] bg-(--brand) text-white p-8 sm:p-12 md:p-16 relative overflow-hidden">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                What to carry when collecting your vehicle
              </h2>
              <p className="mt-4 text-base sm:text-lg text-white/90 leading-relaxed">
                Before collecting keys from the owner or rental shop, ensure you have the mandatory physical identification documents ready.
              </p>

              {/* Two item list */}
              <ul className="mt-6 space-y-3 text-sm sm:text-base font-semibold">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                  <span>Original valid Indian driving license</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                  <span>Original government ID proof (Aadhaar card, Voter ID or Passport)</span>
                </li>
              </ul>

              <p className="mt-6 text-sm text-white/80 leading-relaxed">
                The owner can refuse vehicle handover without these physical documents. Screenshots or digital photocopies are not accepted.
              </p>

              {/* White pill button */}
              <div className="mt-8">
                <Link
                  href="/help"
                  className="inline-flex items-center justify-center h-12 px-8 rounded-full bg-white text-(--ink) font-bold text-sm hover:bg-white/90 transition-colors select-none"
                >
                  Read the help page
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
