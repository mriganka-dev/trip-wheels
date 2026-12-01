"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PinPicker, Coordinates } from "@/components/shared/pin-picker";
import { useAuth } from "@/hooks/use-auth";
import { getActiveDestinations } from "@/lib/api/destinations";
import { getOwnProfile, updatePublisherProfile } from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

export default function VerificationProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isIndividual = user?.role === "individual";

  const profileQuery = useQuery({
    queryKey: queryKeys.publisher.profile,
    queryFn: getOwnProfile,
  });

  const destinationsQuery = useQuery({
    queryKey: ["destinations", "active"],
    queryFn: getActiveDestinations,
  });

  const [destination, setDestination] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupLandmark, setPickupLandmark] = useState("");
  const [pin, setPin] = useState<Coordinates | null>(null);
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");

  useEffect(() => {
    const p = profileQuery.data;
    if (!p) return;
    setDestination(p.destination ?? "");
    setBusinessName(p.businessName ?? "");
    setBusinessAddress(p.businessAddress ?? "");
    setGstNumber(p.gstNumber ?? "");
    setPickupAddress(p.agentPickup?.address ?? "");
    setPickupLandmark(p.agentPickup?.landmark ?? "");
    const coords = p.agentPickup?.location?.coordinates;
    if (coords && coords.length === 2) {
      setPin({ lat: coords[1], lng: coords[0] });
    }
    setCity(p.individualArea?.city ?? "");
    setArea(p.individualArea?.area ?? "");
  }, [profileQuery.data]);

  const saveMutation = useMutation({
    mutationFn: updatePublisherProfile,
    onSuccess: () => {
      toast.success("Details saved.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.publisher.profile });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not save details.");
    },
  });

  if (profileQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const locked = profileQuery.data?.verificationStatus === "pending";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isIndividual) {
      saveMutation.mutate({
        destination,
        individualArea: { city: city.trim(), area: area.trim() },
      });
    } else {
      saveMutation.mutate({
        destination,
        businessName: businessName.trim(),
        businessAddress: businessAddress.trim(),
        gstNumber: gstNumber.trim() || undefined,
        agentPickup: {
          address: pickupAddress.trim(),
          landmark: pickupLandmark.trim() || undefined,
          location: pin
            ? { type: "Point", coordinates: [pin.lng, pin.lat] }
            : undefined,
        },
      });
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          {isIndividual ? "Your details" : "Business details"}
        </h1>
        <Button variant="outline" size="sm" render={<Link href="/verification" />}>
          Back to Verification
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isIndividual ? "Pickup area" : "Business & pickup location"}</CardTitle>
          <CardDescription>
            {isIndividual
              ? "Customers see only the area. You agree the exact pickup point with each customer after you accept."
              : "Your fixed pickup location is shown to customers after confirmation."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="vp-destination">Destination</Label>
              <select
                id="vp-destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                disabled={locked || saveMutation.isPending}
                required
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                <option value="">Select destination</option>
                {(destinationsQuery.data ?? []).map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {isIndividual ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="vp-city">City</Label>
                  <Input
                    id="vp-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={locked || saveMutation.isPending}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vp-area">Area</Label>
                  <Input
                    id="vp-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    disabled={locked || saveMutation.isPending}
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="vp-bname">Business name</Label>
                  <Input
                    id="vp-bname"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    disabled={locked || saveMutation.isPending}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vp-baddr">Business address</Label>
                  <Input
                    id="vp-baddr"
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    disabled={locked || saveMutation.isPending}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vp-gst">GST number (optional)</Label>
                  <Input
                    id="vp-gst"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    disabled={locked || saveMutation.isPending}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vp-paddr">Pickup address</Label>
                  <Input
                    id="vp-paddr"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    disabled={locked || saveMutation.isPending}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vp-plandmark">Landmark (optional)</Label>
                  <Input
                    id="vp-plandmark"
                    value={pickupLandmark}
                    onChange={(e) => setPickupLandmark(e.target.value)}
                    disabled={locked || saveMutation.isPending}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Pickup pin</Label>
                  <PinPicker value={pin} onChange={setPin} />
                </div>
              </>
            )}

            <Button type="submit" disabled={locked || saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : "Save details"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
