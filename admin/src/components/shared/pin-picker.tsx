"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { LocateFixed, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export interface Coordinates {
  lat: number;
  lng: number;
}

const DEFAULT_CENTER: Coordinates = { lat: 27.041, lng: 88.2663 };

const LeafletMap = dynamic(
  async () => {
    const L = await import("leaflet");
    const RL = await import("react-leaflet");

    function MapEvents({
      onSelect,
      interactive,
    }: {
      onSelect?: (coords: Coordinates) => void;
      interactive: boolean;
    }) {
      RL.useMapEvents({
        click(e) {
          if (interactive && onSelect) {
            onSelect({
              lat: Number(e.latlng.lat.toFixed(6)),
              lng: Number(e.latlng.lng.toFixed(6)),
            });
          }
        },
      });
      return null;
    }

    const markerIcon = L.divIcon({
      className: "tw-map-pin",
      html: `<div style="width:16px;height:16px;border-radius:9999px;background:#171717;border:2px solid #ffffff;"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    return function InnerMap({
      value,
      onChange,
      interactive,
      heightClass = "h-64",
    }: {
      value: Coordinates;
      onChange?: (coords: Coordinates) => void;
      interactive: boolean;
      heightClass?: string;
    }) {
      return (
        <div className={`w-full overflow-hidden rounded-lg border border-border ${heightClass}`}>
          <RL.MapContainer
            center={[value.lat, value.lng]}
            zoom={13}
            scrollWheelZoom={false}
            className="h-full w-full z-0"
          >
            <RL.TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <RL.Marker
              position={[value.lat, value.lng]}
              icon={markerIcon}
              draggable={interactive}
              eventHandlers={
                interactive && onChange
                  ? {
                      dragend: (e) => {
                        const pos = e.target.getLatLng();
                        onChange({
                          lat: Number(pos.lat.toFixed(6)),
                          lng: Number(pos.lng.lng.toFixed(6)),
                        });
                      },
                    }
                  : undefined
              }
            />
            <MapEvents onSelect={onChange} interactive={interactive} />
          </RL.MapContainer>
        </div>
      );
    };
  },
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full rounded-lg" />,
  }
);

export interface PinPickerProps {
  value: Coordinates | null;
  onChange: (coords: Coordinates | null) => void;
}

export function PinPicker({ value, onChange }: PinPickerProps) {
  const current = value ?? DEFAULT_CENTER;
  const [locError, setLocError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocError("Location is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onChange({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      () => {
        setLocating(false);
        setLocError("Could not read your current location.");
      }
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="gap-1.5"
        >
          <LocateFixed className="h-4 w-4" />
          {locating ? "Locating..." : "Use my current location"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(null)}
          className="gap-1.5"
        >
          <RotateCcw className="h-4 w-4" />
          Reset pin
        </Button>
      </div>

      <LeafletMap value={current} onChange={onChange} interactive={true} />

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pin-latitude">Latitude</Label>
          <Input
            id="pin-latitude"
            type="number"
            step="0.000001"
            value={value ? value.lat : ""}
            placeholder="27.041000"
            onChange={(e) => {
              const lat = Number(e.target.value);
              if (!Number.isNaN(lat)) {
                onChange({ lat, lng: current.lng });
              }
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pin-longitude">Longitude</Label>
          <Input
            id="pin-longitude"
            type="number"
            step="0.000001"
            value={value ? value.lng : ""}
            placeholder="88.266300"
            onChange={(e) => {
              const lng = Number(e.target.value);
              if (!Number.isNaN(lng)) {
                onChange({ lat: current.lat, lng });
              }
            }}
          />
        </div>
      </div>

      {locError && (
        <p className="text-xs text-destructive" role="alert">
          {locError}
        </p>
      )}
    </div>
  );
}

export function MapView({ value }: { value: Coordinates }) {
  return <LeafletMap value={value} interactive={false} heightClass="h-52" />;
}
