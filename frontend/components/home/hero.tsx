import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Header } from "@/components/layout/header";
import { SearchPanel } from "@/components/search/search-panel";
import type { Destination } from "@/types/destination";
import clsx from "clsx";

export interface HeroProps {
  hasPhoto?: boolean;
  destinations?: Destination[];
  className?: string;
}

export function Hero({
  hasPhoto = false,
  destinations = [],
  className,
}: HeroProps) {
  return (
    <section className={clsx("relative w-full pt-4 px-4 sm:px-6 mb-24 md:mb-28", className)}>
      {/* Outer rounded hero container */}
      <div
        className={clsx(
          "relative w-full rounded-[32px] overflow-hidden min-h-[580px] md:min-h-[640px] lg:min-h-[680px] flex flex-col justify-between",
          hasPhoto ? "bg-(--brand)" : "bg-(--brand)"
        )}
      >
        {/* Real photo if available */}
        {hasPhoto && (
          <>
            <Image
              src="/images/hero/hero.jpg"
              alt="Road at travel destination"
              fill
              priority
              className="object-cover object-center select-none"
              sizes="100vw"
            />
            {/* Flat black overlay at 18% for AA contrast, no gradients */}
            <div className="absolute inset-0 bg-black/18 pointer-events-none" />
          </>
        )}

        {/* Top: Header inside hero container */}
        <div className="relative z-10 w-full">
          <Header variant="hero" />
        </div>

        {/* Center: Headline, subtext and yellow button */}
        <div className="relative z-10 w-full py-12 md:py-16">
          <Container>
            <div className="max-w-[620px]">
              <h1 className="text-3xl sm:text-5xl md:text-[60px] font-extrabold text-white tracking-[-0.03em] leading-[1.08]">
                Bikes and cars at your destination, booked before you arrive
              </h1>
              <p className="mt-5 text-lg sm:text-[22px] text-white/90 leading-[1.4] max-w-[560px]">
                Pick a destination, choose a bike or car from local owners and rental shops, and pay the owner when you pick it up.
              </p>

              {/* Secondary button - yellow accent location 1 */}
              <div className="mt-8">
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center justify-between gap-4 h-14 sm:h-16 px-8 w-full sm:w-[270px] rounded-[16px] bg-[#FFC800] text-(--ink) font-bold text-base hover:bg-[#F0BC00] transition-colors select-none shadow-sm"
                >
                  <span>How it works</span>
                  <ArrowRight className="w-5 h-5 shrink-0 text-(--ink)" />
                </Link>
              </div>
            </div>
          </Container>
        </div>

        {/* Bottom space to let SearchPanel straddle the edge */}
        <div className="h-16 md:h-20" />
      </div>

      {/* Search panel straddling the hero bottom edge */}
      <div className="relative -mt-20 md:-mt-24 z-20">
        <Container>
          <SearchPanel mode="hero" destinations={destinations} />
        </Container>
      </div>
    </section>
  );
}
