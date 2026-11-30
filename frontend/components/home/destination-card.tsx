import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import type { Destination } from "@/types/destination";
import clsx from "clsx";

export interface DestinationCardProps {
  destination: Destination;
  hasPhoto?: boolean;
  className?: string;
}

export function DestinationCard({
  destination,
  hasPhoto = false,
  className,
}: DestinationCardProps) {
  const landmarkText = destination.landmarks
    ?.slice(0, 3)
    .map((l) => l.name)
    .join(", ");

  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className={clsx(
        "group flex flex-col justify-between rounded-[24px] bg-(--surface) p-4 transition-colors hover:bg-(--surface-dark)/60 select-none",
        className
      )}
    >
      <div>
        {/* Real photo if available, otherwise clean surface placeholder without fake illustrations */}
        {hasPhoto ? (
          <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[16px] bg-(--surface-dark)">
            <Image
              src={`/images/destinations/${destination.slug}.jpg`}
              alt={`${destination.name}, ${destination.state}`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-102"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </div>
        ) : (
          <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[16px] bg-(--surface-dark) flex items-center justify-center text-(--ink-soft)">
            <MapPin className="w-8 h-8 opacity-40" />
          </div>
        )}

        {/* Content */}
        <div className="mt-4">
          <h3 className="text-xl font-bold text-(--ink) tracking-tight group-hover:text-(--brand) transition-colors">
            {destination.name}
          </h3>
          <p className="text-sm font-medium text-(--ink-soft)">
            {destination.state}
          </p>

          {landmarkText && (
            <p className="mt-2 text-xs text-(--ink-soft) line-clamp-2">
              Near {landmarkText}
            </p>
          )}
        </div>
      </div>

      {/* Action link */}
      <div className="mt-4 pt-3 border-t border-(--line) flex items-center justify-between text-xs font-semibold text-(--brand)">
        <span>See vehicles</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
