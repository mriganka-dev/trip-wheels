"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PinPicker, type Coordinates } from "@/components/shared/pin-picker";
import { useAuth } from "@/hooks/use-auth";
import { getActiveDestinations } from "@/lib/api/destinations";
import { updatePublisherProfile } from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";

export default function VerificationProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, profile, verificationStatus, refetchProfile } = useAuth();

  const isAgent = user?.role === "agent";
  const isLocked = verificationStatus === "pending";

  const destinationsQuery = useQuery({
    queryKey: queryKeys.destinations.list,
    queryFn: getActiveDestinations,
    retry: false,
  });

  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pin, setPin] = useState<Coordinates | null>(null);

  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [destination, setDestination] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setBusinessName(profile.businessName ?? "");
    setBusinessAddress(profile.businessAddress ?? "");
    setGstNumber(profile.gstNumber ?? "");
    setPickupAddress(profile.agentPickup?.address ?? "");
    setLandmark(profile.agentPickup?.landmark ?? "");
    if (profile.agentPickup?.location?.coordinates?.length === 2) {
      const [lng, lat] = profile.agentPickup.location.coordinates;
      setPin({ lat, lng });
    }
    setCity(profile.individualArea?.city ?? "");
    setArea(profile.individualArea?.area ?? "");
    setDestination(profile.destination ?? "");
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    setError(null);
    setSaving(true);

    try {
      if (isAgent) {
        await updatePublisherProfile({
          businessName: businessName.trim(),
          businessAddress: businessAddress.trim(),
          gstNumber: gstNumber.trim() || undefined,
          destination: destination || undefined,
          agentPickup: {
            address: pickupAddress.trim(),
            landmark: landmark.trim() || undefined,
            location: pin
              ? { type: "Point", coordinates: [pin.lng, pin.lat] }
              : undefined,
          },
        });
      } else {
        await updatePublisherProfile({
          destination: destination || undefined,
          individualArea: {
            city: city.trim(),
            area: area.trim(),
          },
        });
      }

      await queryClient.invalidateQueries({ queryKey: queryKeys.publisher.profile });
      await refetchProfile();
      toast.success("Details saved.");
      router.push("/verification");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save details.");
    } finally {
      setSaving(false);
    }
  };

  const title = isAgent ? "Business details" : "Your details";
  const destinations = destinationsQuery.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title={title} />

      {isLocked && (
        <Alert>
          <AlertDescription>
            Your verification is in review. Editing is locked until review completes.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="border-b border-border flex flex-row items-center justify-between">
          <CardTitle className="text-base">{title}</CardTitle>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/verification" />}
          >
            Back to verification
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-2xl">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {isAgent ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="businessName">Business name</Label>
                  <Input
                    id="businessName"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    disabled={isLocked}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="businessAddress">Business address</Label>
                  <Textarea
                    id="businessAddress"
                    rows={2}
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    disabled={isLocked}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="gstNumber">GST number (optional)</Label>
                  <Input
                    id="gstNumber"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    disabled={isLocked}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pickupAddress">Pickup address</Label>
                  <Input
                    id="pickupAddress"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    disabled={isLocked}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Shown to customers after booking confirmation, so it must be accurate.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="landmark">Landmark</Label>
                  <Input
                    id="landmark"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    disabled={isLocked}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Pickup location on the map</Label>
                  <PinPicker value={pin} onChange={setPin} />
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={isLocked}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="area">Area</Label>
                  <Input
                    id="area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    disabled={isLocked}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Customers see only the area. You agree the exact pickup point with each customer after you accept.
                  </p>
                </div>
              </>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="destination">Destination</Label>
              <Select
                value={destination}
                onValueChange={(v) => setDestination(v ?? "")}
                disabled={isLocked}
              >
                <SelectTrigger id="destination">
                  <SelectValue placeholder="Select destination" />
                </SelectTrigger>
                <SelectContent>
                  {destinations.map((dest) => (
                    <SelectItem key={dest._id} value={dest._id}>
                      {dest.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={isLocked || saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href="/verification" />}
              >
                Back to verification
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
