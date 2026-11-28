"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ExternalLink } from "lucide-react";
import { EmptyState } from "./detail-helpers";
import { cn } from "@/lib/utils";

export interface MapViewProps {
  latitude: number;
  longitude: number;
  label?: string;
  className?: string;
}

export function MapViewClient({
  latitude,
  longitude,
  label,
  className,
}: MapViewProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<L.Map | null>(null);

  const hasValidCoords =
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude) &&
    !(latitude === 0 && longitude === 0) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  React.useEffect(() => {
    if (!hasValidCoords || !containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 15,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: "tw-leaflet-pin",
      html: '<div style="width:16px;height:16px;border-radius:9999px;background:#171717;border:3px solid #ffffff;"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    const marker = L.marker([latitude, longitude], { icon: pinIcon }).addTo(map);
    if (label) {
      marker.bindPopup(label);
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [hasValidCoords, label, latitude, longitude]);

  if (!hasValidCoords) {
    return (
      <EmptyState
        title="No coordinates available"
        description="Valid latitude and longitude are not recorded for this location."
        className={className}
      />
    );
  }

  const osmUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card overflow-hidden",
        className
      )}
    >
      <div ref={containerRef} className="w-full h-56 sm:h-64 z-0" />
      <div className="flex items-center justify-between px-3 py-2 border-t border-border text-xs text-muted-foreground">
        <span>
          {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </span>
        <a
          href={osmUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
        >
          Open in OpenStreetMap
          <ExternalLink className="size-3" />
        </a>
      </div>
    </div>
  );
}
