"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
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
import { MultiStepForm, type StepItem } from "@/components/shared/multi-step-form";
import { FileUpload } from "@/components/shared/file-upload";
import { DetailRow } from "@/components/shared/detail-row";
import { useAuth } from "@/hooks/use-auth";
import { getActiveDestinations } from "@/lib/api/destinations";
import {
  createVehicle,
  deleteVehicleImage,
  getVehicle,
  submitVehicle,
  updateVehicle,
  uploadVehicleDocuments,
  uploadVehicleImages,
} from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { FUEL_TYPES, TRANSMISSION_TYPES, VEHICLE_TYPES } from "@/lib/constants";
import type { FuelType, TransmissionType, VehicleType } from "@/types/vehicle";

const STEPS: StepItem[] = [
  { id: "basics", label: "Basics" },
  { id: "pricing", label: "Pricing" },
  { id: "pickup", label: "Pickup" },
  { id: "photos", label: "Photos" },
  { id: "documents", label: "Documents" },
  { id: "review", label: "Review" },
];

export function VehicleForm({ vehicleId: initialId }: { vehicleId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, profile } = useAuth();

  const draftId = initialId || searchParams.get("draft") || undefined;
  const [vehicleId, setVehicleId] = useState<string | undefined>(draftId);
  const [step, setStep] = useState<string>("basics");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const destinationsQuery = useQuery({
    queryKey: queryKeys.destinations.list,
    queryFn: getActiveDestinations,
    retry: false,
  });

  const vehicleQuery = useQuery({
    queryKey: queryKeys.vehicles.detail(vehicleId ?? ""),
    queryFn: () => getVehicle(vehicleId!),
    enabled: Boolean(vehicleId),
    retry: false,
  });

  // Basics
  const [destination, setDestination] = useState("");
  const [type, setType] = useState<VehicleType>("car");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [variant, setVariant] = useState("");
  const [year, setYear] = useState("2024");
  const [color, setColor] = useState("");
  const [transmission, setTransmission] = useState<TransmissionType>("manual");
  const [fuelType, setFuelType] = useState<FuelType>("petrol");
  const [seats, setSeats] = useState("5");
  const [engineCc, setEngineCc] = useState("150");

  // Pricing
  const [perDay, setPerDay] = useState("");
  const [perHour, setPerHour] = useState("");
  const [deposit, setDeposit] = useState("");
  const [minRentalHours, setMinRentalHours] = useState("24");
  const [freeCancelHours, setFreeCancelHours] = useState("24");
  const [cancelNotes, setCancelNotes] = useState("");

  // Photos
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Documents
  const [chassisNumber, setChassisNumber] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [rcOwnerName, setRcOwnerName] = useState("");
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState("");
  const [insuranceExpiresAt, setInsuranceExpiresAt] = useState("");
  const [rcFile, setRcFile] = useState<File | null>(null);
  const [insuranceFile, setInsuranceFile] = useState<File | null>(null);
  const [nocFile, setNocFile] = useState<File | null>(null);

  useEffect(() => {
    if (!destination && profile?.destination) {
      setDestination(profile.destination);
    }
  }, [profile?.destination, destination]);

  useEffect(() => {
    const v = vehicleQuery.data;
    if (!v) return;
    setDestination(
      typeof v.destination === "string" ? v.destination : v.destination?._id ?? ""
    );
    setType(v.type);
    setBrand(v.brand);
    setModel(v.model);
    setVariant(v.variant ?? "");
    setYear(String(v.year));
    setColor(v.color ?? "");
    setTransmission(v.transmission);
    setFuelType(v.fuelType);
    if (v.seats) setSeats(String(v.seats));
    if (v.engineCc) setEngineCc(String(v.engineCc));
    setPerDay(String(v.pricing?.perDay ?? ""));
    setPerHour(v.pricing?.perHour ? String(v.pricing.perHour) : "");
    setDeposit(v.pricing?.deposit ? String(v.pricing.deposit) : "");
    setMinRentalHours(String(v.minRentalHours ?? 24));
    setFreeCancelHours(
      String(v.cancellationPolicy?.freeCancellationHoursBeforePickup ?? 24)
    );
    setCancelNotes(v.cancellationPolicy?.notes ?? "");
    setChassisNumber(v.chassisNumber ?? "");
    setRegistrationNumber(v.registrationNumber ?? "");
    setRcOwnerName(v.rc?.ownerName ?? "");
    setInsurancePolicyNumber(v.insurance?.policyNumber ?? "");
    if (v.insurance?.expiresAt) {
      setInsuranceExpiresAt(v.insurance.expiresAt.slice(0, 10));
    }
  }, [vehicleQuery.data]);

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const isLiveEdit = vehicleQuery.data?.status === "active";
  const images = vehicleQuery.data?.images ?? [];

  const handleSaveBasicsOrPricing = async (nextStep: string) => {
    setError(null);
    setSaving(true);
    try {
      const payload = {
        destination,
        type,
        brand: brand.trim(),
        model: model.trim(),
        variant: variant.trim() || undefined,
        year: Number(year),
        color: color.trim() || undefined,
        transmission,
        fuelType,
        seats: type === "car" ? Number(seats) : null,
        engineCc: type === "bike" ? Number(engineCc) : null,
        pricing: {
          perDay: Number(perDay) || 1,
          perHour: perHour ? Number(perHour) : null,
          deposit: deposit ? Number(deposit) : undefined,
        },
        minRentalHours: Number(minRentalHours) || 24,
        cancellationPolicy: {
          freeCancellationHoursBeforePickup: Number(freeCancelHours) || 24,
          notes: cancelNotes.trim() || undefined,
        },
      };

      if (!vehicleId) {
        const created = await createVehicle(payload);
        setVehicleId(created._id);
        router.replace(`/vehicles/new?draft=${created._id}`);
      } else {
        await updateVehicle(vehicleId, payload);
        await queryClient.invalidateQueries({
          queryKey: queryKeys.vehicles.detail(vehicleId),
        });
      }
      setStep(nextStep);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save vehicle.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async () => {
    if (!vehicleId || !photoFile) return;
    setError(null);
    setSaving(true);
    try {
      await uploadVehicleImages(vehicleId, [photoFile]);
      setPhotoFile(null);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.vehicles.detail(vehicleId),
      });
      toast.success("Photo added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload photo.");
    } finally {
      setSaving(false);
    }
  };

  const handleRemovePhoto = async (imageId?: string) => {
    if (!vehicleId || !imageId) return;
    setSaving(true);
    try {
      await deleteVehicleImage(vehicleId, imageId);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.vehicles.detail(vehicleId),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove photo.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDocuments = async () => {
    if (!vehicleId) return;
    setError(null);
    setSaving(true);
    try {
      await uploadVehicleDocuments(vehicleId, {
        chassisNumber: chassisNumber.trim().toUpperCase(),
        registrationNumber: registrationNumber.replace(/\s+/g, "").toUpperCase(),
        rcOwnerName: rcOwnerName.trim(),
        insurancePolicyNumber: insurancePolicyNumber.trim(),
        insuranceExpiresAt,
        rc: rcFile ?? undefined,
        insurance: insuranceFile ?? undefined,
        noc: nocFile ?? undefined,
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.vehicles.detail(vehicleId),
      });
      setStep("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save documents.");
    } finally {
      setSaving(false);
    }
  };

  const handleNext = () => {
    if (step === "basics") {
      if (!brand.trim() || !model.trim() || !destination) {
        setError("Select a destination and enter brand and model.");
        return;
      }
      handleSaveBasicsOrPricing("pricing");
      return;
    }
    if (step === "pricing") {
      if (!perDay || Number(perDay) <= 0) {
        setError("Enter a valid price per day.");
        return;
      }
      handleSaveBasicsOrPricing("pickup");
      return;
    }
    if (step === "pickup") {
      setStep("photos");
      return;
    }
    if (step === "photos") {
      if (images.length < 3) {
        setError("Add at least 3 photos before continuing.");
        return;
      }
      setStep("documents");
      return;
    }
    if (step === "documents") {
      handleSaveDocuments();
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setError(null);
      setStep(STEPS[stepIndex - 1].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId) return;
    setError(null);
    setSaving(true);
    try {
      await submitVehicle(vehicleId);
      await queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.mine() });
      toast.success("Vehicle sent for review.");
      router.push(`/vehicles/${vehicleId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send for review.");
    } finally {
      setSaving(false);
    }
  };

  const destinations = destinationsQuery.data ?? [];

  return (
    <Card>
      <CardHeader className="border-b border-border flex flex-row items-center justify-between">
        <CardTitle className="text-base">
          {initialId ? `Edit ${brand} ${model}` : "Add a vehicle"}
        </CardTitle>
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/vehicles" />}
        >
          Back
        </Button>
      </CardHeader>

      <CardContent className="p-6">
        {isLiveEdit && (
          <Alert className="mb-5">
            <AlertDescription>
              Changing these details sends this vehicle for review again and hides it from customers until it is approved.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" className="mb-5">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <MultiStepForm
            steps={STEPS}
            currentStep={step}
            onStepChange={(s) => {
              setError(null);
              setStep(s);
            }}
            onNext={handleNext}
            onBack={handleBack}
            isFirstStep={stepIndex === 0}
            isLastStep={step === "review"}
            isSubmitting={saving}
            submitLabel="Send for review"
          >
            {step === "basics" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label>Destination</Label>
                  <Select
                    value={destination}
                    onValueChange={(v) => setDestination(v ?? "")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination" />
                    </SelectTrigger>
                    <SelectContent>
                      {destinations.map((d) => (
                        <SelectItem key={d._id} value={d._id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Type</Label>
                  <Select
                    value={type}
                    onValueChange={(v) => setType((v as VehicleType) || "car")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VEHICLE_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="brand">Brand</Label>
                  <Input
                    id="brand"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="model">Model</Label>
                  <Input
                    id="model"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="variant">Variant</Label>
                  <Input
                    id="variant"
                    value={variant}
                    onChange={(e) => setVariant(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="color">Color</Label>
                  <Input
                    id="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Transmission</Label>
                  <Select
                    value={transmission}
                    onValueChange={(v) =>
                      setTransmission((v as TransmissionType) || "manual")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TRANSMISSION_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Fuel type</Label>
                  <Select
                    value={fuelType}
                    onValueChange={(v) => setFuelType((v as FuelType) || "petrol")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FUEL_TYPES.map((f) => (
                        <SelectItem key={f.value} value={f.value}>
                          {f.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {type === "car" ? (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="seats">Seats</Label>
                    <Input
                      id="seats"
                      type="number"
                      value={seats}
                      onChange={(e) => setSeats(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="engineCc">Engine size (cc)</Label>
                    <Input
                      id="engineCc"
                      type="number"
                      value={engineCc}
                      onChange={(e) => setEngineCc(e.target.value)}
                    />
                  </div>
                )}
              </div>
            )}

            {step === "pricing" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="perDay">Price per day</Label>
                  <Input
                    id="perDay"
                    type="number"
                    value={perDay}
                    onChange={(e) => setPerDay(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="perHour">Price per hour (optional)</Label>
                  <Input
                    id="perHour"
                    type="number"
                    value={perHour}
                    onChange={(e) => setPerHour(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="deposit">Deposit</Label>
                  <Input
                    id="deposit"
                    type="number"
                    value={deposit}
                    onChange={(e) => setDeposit(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    You collect any deposit directly from the customer.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="minRentalHours">Minimum rental hours</Label>
                  <Input
                    id="minRentalHours"
                    type="number"
                    value={minRentalHours}
                    onChange={(e) => setMinRentalHours(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="freeCancelHours">
                    Free cancellation hours before pickup
                  </Label>
                  <Input
                    id="freeCancelHours"
                    type="number"
                    value={freeCancelHours}
                    onChange={(e) => setFreeCancelHours(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="cancelNotes">Cancellation note</Label>
                  <Textarea
                    id="cancelNotes"
                    rows={2}
                    value={cancelNotes}
                    onChange={(e) => setCancelNotes(e.target.value)}
                  />
                </div>
              </div>
            )}

            {step === "pickup" && (
              <div className="flex flex-col gap-3">
                {user?.role === "agent" ? (
                  <DetailRow
                    label="Pickup address"
                    value={profile?.agentPickup?.address || "Not set"}
                  />
                ) : (
                  <DetailRow
                    label="Pickup area"
                    value={
                      profile?.individualArea
                        ? `${profile.individualArea.area}, ${profile.individualArea.city}`
                        : "Not set"
                    }
                  />
                )}
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/verification/profile" />}
                  >
                    Edit in profile
                  </Button>
                </div>
              </div>
            )}

            {step === "photos" && (
              <div className="flex flex-col gap-4">
                <p className="text-xs text-muted-foreground">
                  Add clear photos of the front, back, both sides, the odometer and the number plate. Customers compare the vehicle with these photos at pickup.
                </p>
                <p className="text-sm font-medium">
                  {images.length} of 10 added, at least 3 needed
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {images.map((img, i) => (
                    <div
                      key={img._id || img.publicId || i}
                      className="relative rounded-lg border border-border overflow-hidden"
                    >
                      <img
                        src={img.url}
                        alt={`Vehicle ${i + 1}`}
                        className="h-28 w-full object-cover"
                      />
                      {img._id && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => handleRemovePhoto(img._id)}
                          className="absolute top-1 right-1 h-7 w-7"
                          aria-label="Remove photo"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {images.length < 10 && (
                  <div className="flex flex-col gap-2 max-w-md">
                    <FileUpload kind="photo" value={photoFile} onChange={setPhotoFile} />
                    <div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={!photoFile || saving}
                        onClick={handleUploadPhoto}
                      >
                        {saving ? "Uploading..." : "Upload photo"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === "documents" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chassisNumber">Chassis number</Label>
                  <Input
                    id="chassisNumber"
                    value={chassisNumber}
                    onChange={(e) => setChassisNumber(e.target.value.toUpperCase())}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="registrationNumber">Registration number</Label>
                  <Input
                    id="registrationNumber"
                    value={registrationNumber}
                    onChange={(e) =>
                      setRegistrationNumber(
                        e.target.value.replace(/\s+/g, "").toUpperCase()
                      )
                    }
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="rcOwnerName">RC owner name</Label>
                  <Input
                    id="rcOwnerName"
                    value={rcOwnerName}
                    onChange={(e) => setRcOwnerName(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="insurancePolicyNumber">
                    Insurance policy number
                  </Label>
                  <Input
                    id="insurancePolicyNumber"
                    value={insurancePolicyNumber}
                    onChange={(e) => setInsurancePolicyNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="insuranceExpiresAt">Insurance expiry date</Label>
                  <Input
                    id="insuranceExpiresAt"
                    type="date"
                    value={insuranceExpiresAt}
                    onChange={(e) => setInsuranceExpiresAt(e.target.value)}
                    required
                  />
                </div>

                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FileUpload
                    kind="document"
                    label="RC document"
                    value={rcFile}
                    onChange={setRcFile}
                  />
                  <FileUpload
                    kind="document"
                    label="Insurance document"
                    value={insuranceFile}
                    onChange={setInsuranceFile}
                  />
                  <FileUpload
                    kind="document"
                    label="NOC document (optional)"
                    value={nocFile}
                    onChange={setNocFile}
                  />
                </div>
              </div>
            )}

            {step === "review" && (
              <div className="flex flex-col gap-2">
                <DetailRow label="Vehicle" value={`${brand} ${model} (${year})`} />
                <DetailRow label="Type" value={type} />
                <DetailRow label="Price per day" value={perDay} />
                <DetailRow label="Photos" value={`${images.length} added`} />
                <DetailRow label="Registration number" value={registrationNumber || "-"} />
              </div>
            )}
          </MultiStepForm>
        </form>
      </CardContent>
    </Card>
  );
}
