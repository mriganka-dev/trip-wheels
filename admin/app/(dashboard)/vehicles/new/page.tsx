"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MultiStepForm } from "@/components/shared/multi-step-form";
import { createVehicle, submitVehicle, updateVehicle } from "@/lib/api/vehicles";
import { toast } from "sonner";

export default function NewVehiclePage() {
  const router = useRouter();
  const [step, setStep] = useState("basics");
  const [draftId, setDraftId] = useState<string | null>(null);

  const [type, setType] = useState<"bike" | "car">("bike");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2024");
  const [transmission, setTransmission] = useState<"manual" | "automatic">("manual");
  const [fuelType, setFuelType] = useState<"petrol" | "diesel" | "electric">("petrol");
  const [pricePerDay, setPricePerDay] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        type,
        brand: brand.trim(),
        model: model.trim(),
        year: Number(year),
        transmission,
        fuelType,
        pricePerDay: Number(pricePerDay || 0),
        registrationNumber: registrationNumber.trim().toUpperCase().replace(/\s+/g, ""),
      };
      if (!draftId) {
        const created = await createVehicle(payload);
        setDraftId(created._id);
        return created;
      }
      return updateVehicle(draftId, payload);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not save draft.");
    },
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const saved = await saveMutation.mutateAsync();
      return submitVehicle(saved._id);
    },
    onSuccess: (v) => {
      toast.success("Vehicle sent for review.");
      router.replace(`/vehicles/${v._id}`);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not send for review.");
    },
  });

  const steps = [
    {
      id: "basics",
      label: "Basics",
      content: (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="v-type">Type</Label>
            <select
              id="v-type"
              value={type}
              onChange={(e) => setType(e.target.value as "bike" | "car")}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
            >
              <option value="bike">Bike</option>
              <option value="car">Car</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-brand">Brand</Label>
            <Input id="v-brand" value={brand} onChange={(e) => setBrand(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-model">Model</Label>
            <Input id="v-model" value={model} onChange={(e) => setModel(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-year">Year</Label>
            <Input id="v-year" type="number" value={year} onChange={(e) => setYear(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-trans">Transmission</Label>
            <select
              id="v-trans"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value as "manual" | "automatic")}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
            >
              <option value="manual">Manual</option>
              <option value="automatic">Automatic</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-fuel">Fuel type</Label>
            <select
              id="v-fuel"
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value as "petrol" | "diesel" | "electric")}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
            >
              <option value="petrol">Petrol</option>
              <option value="diesel">Diesel</option>
              <option value="electric">Electric</option>
            </select>
          </div>
        </div>
      ),
    },
    {
      id: "pricing",
      label: "Pricing",
      content: (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="v-price">Price per day</Label>
            <Input
              id="v-price"
              type="number"
              value={pricePerDay}
              onChange={(e) => setPricePerDay(e.target.value)}
              required
            />
          </div>
          <p className="text-xs text-muted-foreground">
            You collect any deposit directly from the customer.
          </p>
        </div>
      ),
    },
    {
      id: "pickup",
      label: "Pickup",
      content: (
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Pickup location is taken from your partner profile.</p>
          <Button variant="outline" size="sm" render={<Link href="/verification/profile" />}>
            Edit pickup in profile
          </Button>
        </div>
      ),
    },
    {
      id: "photos",
      label: "Photos",
      content: (
        <p className="text-sm text-muted-foreground">
          Save your draft first, then upload 3 to 10 photos from the vehicle detail page.
        </p>
      ),
    },
    {
      id: "documents",
      label: "Documents",
      content: (
        <div className="space-y-1.5">
          <Label htmlFor="v-reg">Registration number</Label>
          <Input
            id="v-reg"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
            placeholder="KA01AB1234"
          />
        </div>
      ),
    },
    {
      id: "review",
      label: "Review",
      content: (
        <div className="space-y-2 text-sm">
          <p>
            <strong>Vehicle:</strong> {brand} {model} ({year})
          </p>
          <p>
            <strong>Price per day:</strong> {pricePerDay || "Not set"}
          </p>
          <p>
            <strong>Registration:</strong> {registrationNumber || "Not set"}
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Add a vehicle</h1>
        <Button variant="outline" size="sm" render={<Link href="/vehicles" />}>
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle details</CardTitle>
        </CardHeader>
        <CardContent>
          <MultiStepForm
            steps={steps}
            currentStep={step}
            onStepChange={(next) => {
              if (brand.trim() && model.trim()) {
                void saveMutation.mutateAsync();
              }
              setStep(next);
            }}
            onSubmit={() => submitMutation.mutate()}
            submitLabel="Send for review"
            isSubmitting={submitMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
