"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";
import type { VehicleImage } from "@/types/vehicle";

export interface VehicleGalleryProps {
  images: VehicleImage[];
  title: string;
  className?: string;
}

export function VehicleGallery({ images, title, className }: VehicleGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const validImages = images && images.length > 0 ? images : [];
  const currentImage = validImages[selectedIndex];

  const handlePrevious = useCallback(() => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : validImages.length - 1));
  }, [validImages.length]);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) => (prev < validImages.length - 1 ? prev + 1 : 0));
  }, [validImages.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (validImages.length <= 1) return;
      if (e.key === "ArrowLeft") {
        handlePrevious();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrevious, handleNext, validImages.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrevious();
      }
    }
    touchStartX.current = null;
  };

  if (validImages.length === 0) {
    return (
      <div className={clsx("w-full h-72 sm:h-96 rounded-[24px] bg-(--surface) flex items-center justify-center p-6 text-center select-none", className)}>
        <span className="font-semibold text-sm text-(--ink-soft)">
          {title}
        </span>
      </div>
    );
  }

  return (
    <div className={clsx("space-y-4", className)}>
      {/* Large main image container with 24 px radius */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full aspect-[16/10] sm:h-[460px] rounded-[24px] overflow-hidden bg-(--surface) select-none"
      >
        <Image
          src={currentImage.url}
          alt={`${title} - Photo ${selectedIndex + 1} of ${validImages.length}`}
          fill
          unoptimized
          priority={selectedIndex === 0}
          sizes="(max-width: 1024px) 100vw, 768px"
          className="object-cover"
        />

        {/* Arrow navigation on desktop / hover */}
        {validImages.length > 1 && (
          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onClick={handlePrevious}
              aria-label="Previous photo"
              className="pointer-events-auto p-2.5 rounded-full bg-white/90 text-(--ink) shadow-md hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-(--brand)"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="pointer-events-auto p-2.5 rounded-full bg-white/90 text-(--ink) shadow-md hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-(--brand)"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Photo count indicator */}
        <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs font-semibold px-3 py-1 rounded-full select-none">
          {selectedIndex + 1} / {validImages.length}
        </div>
      </div>

      {/* Desktop thumbnails */}
      {validImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
          {validImages.map((img, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View photo ${index + 1}`}
                className={clsx(
                  "relative w-20 h-16 sm:w-24 sm:h-18 rounded-[14px] overflow-hidden shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-(--brand)",
                  isSelected
                    ? "ring-2 ring-(--brand) ring-offset-2 opacity-100"
                    : "opacity-60 hover:opacity-100"
                )}
              >
                <Image
                  src={img.url}
                  alt={`${title} thumbnail ${index + 1}`}
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
