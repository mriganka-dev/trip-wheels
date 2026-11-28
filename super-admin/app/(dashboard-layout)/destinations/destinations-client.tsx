"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/common/data-table";
import { MapView } from "@/components/common/map-view";
import {
  createDestination,
  getAdminDestinations,
  updateDestination,
} from "@/lib/api/destinations";
import { queryKeys } from "@/lib/query-keys";
import { useUrlState } from "@/hooks/use-url-state";
import type {
  DestinationItem,
  DestinationLandmark,
} from "@/types/destinations";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

interface LandmarkFormItem {
  name: string;
  type: DestinationLandmark["type"];
  lat: string;
  lng: string;
}

export function DestinationsClient() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { page, pageSize } = useUrlState({ defaultPageSize: 20 });

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<DestinationItem | null>(
    null
  );
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [slugEdited, setSlugEdited] = React.useState(false);
  const [stateName, setStateName] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [latInput, setLatInput] = React.useState("");
  const [lngInput, setLngInput] = React.useState("");
  const [landmarks, setLandmarks] = React.useState<LandmarkFormItem[]>([]);
  const [nearbyIds, setNearbyIds] = React.useState<string[]>([]);
  const [formError, setFormError] = React.useState<string | null>(null);

  const destinationsQuery = useQuery({
    queryKey: queryKeys.destinations.list({ page, limit: pageSize }),
    queryFn: () => getAdminDestinations({ page, limit: pageSize }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const lat = parseFloat(latInput);
      const lng = parseFloat(lngInput);
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        throw new Error("Enter valid latitude and longitude numbers.");
      }

      const parsedLandmarks: DestinationLandmark[] = landmarks
        .filter((l) => l.name.trim().length > 0)
        .map((l) => ({
          name: l.name.trim(),
          type: l.type,
          location: {
            type: "Point",
            coordinates: [parseFloat(l.lng) || lng, parseFloat(l.lat) || lat],
          },
        }));

      if (editingItem) {
        return updateDestination(editingItem._id, {
          name: name.trim(),
          state: stateName.trim(),
          isActive,
          location: { type: "Point", coordinates: [lng, lat] },
          landmarks: parsedLandmarks,
          nearbyDestinations: nearbyIds,
        });
      }

      return createDestination({
        name: name.trim(),
        slug: slug.trim(),
        state: stateName.trim(),
        isActive,
        location: { type: "Point", coordinates: [lng, lat] },
        landmarks: parsedLandmarks,
        nearbyDestinations: nearbyIds,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.destinations.all,
      });
      setSheetOpen(false);
      showToast(
        editingItem ? "Destination updated." : "Destination created.",
        "brand"
      );
    },
    onError: (err: unknown) => {
      setFormError(
        err instanceof Error ? err.message : "Failed to save destination."
      );
    },
  });

  const openCreate = () => {
    setEditingItem(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setStateName("");
    setIsActive(true);
    setLatInput("");
    setLngInput("");
    setLandmarks([]);
    setNearbyIds([]);
    setFormError(null);
    setSheetOpen(true);
  };

  const openEdit = (item: DestinationItem) => {
    setEditingItem(item);
    setName(item.name);
    setSlug(item.slug);
    setSlugEdited(true);
    setStateName(item.state);
    setIsActive(item.isActive);
    const coords = item.location?.coordinates || [0, 0];
    setLngInput(String(coords[0] ?? ""));
    setLatInput(String(coords[1] ?? ""));
    setLandmarks(
      (item.landmarks || []).map((l) => ({
        name: l.name,
        type: l.type,
        lat: String(l.location?.coordinates?.[1] ?? ""),
        lng: String(l.location?.coordinates?.[0] ?? ""),
      }))
    );
    setNearbyIds(
      (item.nearbyDestinations || []).map((n) =>
        typeof n === "string" ? n : n._id
      )
    );
    setFormError(null);
    setSheetOpen(true);
  };

  const columns: ColumnDef<DestinationItem, unknown>[] = [
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium text-sm">{row.original.name}</span>
          <span className="font-mono text-xs text-muted-foreground">
            /{row.original.slug}
          </span>
        </div>
      ),
    },
    {
      id: "state",
      header: "State",
      cell: ({ row }) => <span className="text-xs">{row.original.state}</span>,
    },
    {
      id: "active",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          tone={row.original.isActive ? "brand" : "neutral"}
          variant="outline"
        >
          {row.original.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "landmarks",
      header: "Landmarks",
      cell: ({ row }) => (
        <span className="text-xs">{row.original.landmarks?.length ?? 0}</span>
      ),
    },
    {
      id: "nearby",
      header: "Nearby destinations",
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.nearbyDestinations?.length ?? 0}
        </span>
      ),
    },
  ];

  const allDestinations = destinationsQuery.data?.items || [];
  const parsedLat = parseFloat(latInput);
  const parsedLng = parseFloat(lngInput);
  const showDeactivateWarning = Boolean(editingItem?.isActive && !isActive);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Destinations</h1>
          <p className="text-sm text-muted-foreground">
            Manage active cities, coordinates, landmarks, and nearby links.
          </p>
        </div>

        <Button
          size="sm"
          onClick={openCreate}
          className="cursor-pointer self-start"
        >
          <Plus className="size-4 mr-1.5" />
          Add destination
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={allDestinations}
        totalItems={destinationsQuery.data?.totalItems || 0}
        isLoading={destinationsQuery.isLoading}
        isError={destinationsQuery.isError}
        onRetry={() => void destinationsQuery.refetch()}
        onRowClick={openEdit}
        emptyTitle="No destinations found"
        emptyDescription="Add a destination to make it available on the platform."
      />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingItem ? `Edit ${editingItem.name}` : "Add destination"}
            </SheetTitle>
            <SheetDescription>
              Configure destination metadata, coordinates, and landmarks.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-4">
            {formError && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="size-4" />
                <AlertDescription className="text-xs">
                  {formError}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="dest-name">Name</Label>
              <Input
                id="dest-name"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugEdited && !editingItem) {
                    setSlug(slugify(val));
                  }
                }}
                placeholder="e.g. Manali"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dest-slug">Slug</Label>
              <Input
                id="dest-slug"
                value={slug}
                disabled={Boolean(editingItem)}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="manali"
              />
              <p className="text-[11px] text-muted-foreground">
                Customer URL path: /destinations/{slug || "slug"}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dest-state">State</Label>
              <Input
                id="dest-state"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. Himachal Pradesh"
              />
            </div>

            <div className="flex items-center justify-between rounded-md border border-border p-3">
              <div>
                <p className="text-sm font-medium">Active</p>
                <p className="text-xs text-muted-foreground">
                  Visible to customers for vehicle search
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            {showDeactivateWarning && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription className="text-xs">
                  Customers will no longer see this destination. Existing
                  bookings are not changed.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="dest-lat">Latitude</Label>
                <Input
                  id="dest-lat"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="32.2432"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dest-lng">Longitude</Label>
                <Input
                  id="dest-lng"
                  value={lngInput}
                  onChange={(e) => setLngInput(e.target.value)}
                  placeholder="77.1892"
                />
              </div>
            </div>

            {!Number.isNaN(parsedLat) && !Number.isNaN(parsedLng) && (
              <MapView
                latitude={parsedLat}
                longitude={parsedLng}
                label={name || "Destination"}
              />
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Landmarks</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() =>
                    setLandmarks((prev) => [
                      ...prev,
                      {
                        name: "",
                        type: "bus_stand",
                        lat: latInput,
                        lng: lngInput,
                      },
                    ])
                  }
                >
                  <Plus className="size-3 mr-1" />
                  Add landmark
                </Button>
              </div>
              {landmarks.map((lm, idx) => (
                <div
                  key={`lm-${idx}`}
                  className="grid grid-cols-12 gap-2 items-center rounded-md border border-border p-2"
                >
                  <Input
                    className="col-span-5 h-8 text-xs"
                    placeholder="Landmark name"
                    value={lm.name}
                    onChange={(e) =>
                      setLandmarks((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                  />
                  <div className="col-span-5">
                    <Select
                      value={lm.type}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setLandmarks((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  type: e.target
                                    .value as DestinationLandmark["type"],
                                }
                              : item
                          )
                        )
                      }
                      options={[
                        { label: "Railway station", value: "railway_station" },
                        { label: "Airport", value: "airport" },
                        { label: "Bus stand", value: "bus_stand" },
                        { label: "Other", value: "other" },
                      ]}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="col-span-2 text-destructive"
                    onClick={() =>
                      setLandmarks((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            {allDestinations.filter((d) => d._id !== editingItem?._id).length >
              0 && (
              <div className="space-y-2">
                <Label>Nearby destinations</Label>
                <div className="max-h-36 overflow-y-auto rounded-md border border-border p-2 space-y-1">
                  {allDestinations
                    .filter((d) => d._id !== editingItem?._id)
                    .map((d) => (
                      <label
                        key={d._id}
                        className="flex items-center gap-2 text-xs py-1 cursor-pointer"
                      >
                        <Checkbox
                          checked={nearbyIds.includes(d._id)}
                          onCheckedChange={(checked) => {
                            setNearbyIds((prev) =>
                              checked
                                ? [...prev, d._id]
                                : prev.filter((id) => id !== d._id)
                            );
                          }}
                        />
                        <span>{d.name}</span>
                      </label>
                    ))}
                </div>
              </div>
            )}
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSheetOpen(false)}
              disabled={saveMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              isLoading={saveMutation.isPending}
              onClick={() => {
                setFormError(null);
                saveMutation.mutate();
              }}
              className="cursor-pointer"
            >
              Save destination
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
