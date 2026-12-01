"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { LocateFixed, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface Coordinates {
  lat: number;
  lng: number;
}

const DEFAULT_CENTER: Coordinates = { lat: 20.5937, lng: 78.9629 };

const LeafletMap = dynamic(
  () =>
    import("react-leaflet").then((mod) => {
      const { MapContainer, TileLayer, Marker, useMapEvents } = mod;

      function ClickHandler({
        onPick,
      }: {
        onPick?: (coords: Coordinates) => void;
      }) {
        useMapEvents({
          click(e) {
            onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
          },
        });
        return null;
      }

      return function InnerMap({
        value,
        onChange,
        readOnly = false,
      }: {
        value: Coordinates;
        onChange?: (coords: Coordinates) => void;
        readOnly?: boolean;
      }) {
        return (
          <MapContainer
            center={[value.lat, value.lng]}
            zoom={13}
            className="h-64 w-full rounded-md border z-0"
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {!readOnly && <ClickHandler onPick={onChange} />}
            <Marker
              position={[value.lat, value.lng]}
              draggable={!readOnly}
              eventHandlers={
                !readOnly
                  ? {
                      dragend(e) {
                        const pos = e.target.getLatLng();
                        onChange?.({ lat: pos.lat, lng: pos.lng });
                      },
                    }
                  : undefined
              }
            />
          </MapContainer>
        );
      };
    }),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full rounded-md border bg-muted flex items-center justify-center text-sm text-muted-foreground">
        Loading map...
      </div>
    ),
  }
);

export function PinPicker({
  value,
  onChange,
  defaultValue = DEFAULT_CENTER,
}: {
  value: Coordinates | null;
  onChange: (coords: Coordinates | null) => void;
  defaultValue?: Coordinates;
}) {
  const [geoError, setGeoError] = useState<string | null>(null);
  const current = value ?? defaultValue;

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setGeoError("Location is not supported by this browser.");
      return;
    }
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      () => {
        setGeoError("Unable to get your current location.");
      }
    );
  };

  return (
    <div className="space-y-3">
      <LeafletMap value={current} onChange={(c) => onChange(c)} />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={handleLocate}>
          <LocateFixed className="mr-1.5 h-4 w-4" />
          Use my current location
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(null)}
        >
          <RotateCcw className="mr-1.5 h-4 w-4" />
          Reset pin
        </Button>
      </div>

      {geoError && (
        <p className="text-sm text-destructive" role="alert">
          {geoError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="pin-lat">Latitude</Label>
          <Input
            id="pin-lat"
            type="number"
            step="0.000001"
            value={value ? value.lat : ""}
            onChange={(e) => {
              const lat = parseFloat(e.target.value);
              if (!Number.isNaN(lat)) {
                onChange({ lat, lng: current.lng });
              }
            }}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pin-lng">Longitude</Label>
          <Input
            id="pin-lng"
            type="number"
            step="0.000001"
            value={value ? value.lng : ""}
            onChange={(e) => {
              const lng = parseFloat(e.target.value);
              if (!Number.isNaN(lng)) {
                onChange({ lat: current.lat, lng });
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function PinMapView({ value }: { value: Coordinates }) {
  return <LeafletMap value={value} readOnly />;
}
