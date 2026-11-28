"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { MapViewProps } from "./map-view-client";

const DynamicMapView = dynamic(
  () => import("./map-view-client").then((m) => m.MapViewClient),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full rounded-lg" />,
  }
);

export function MapView(props: MapViewProps) {
  return <DynamicMapView {...props} />;
}

export type { MapViewProps };
