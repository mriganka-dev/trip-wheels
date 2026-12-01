"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getVehicle, updateVehicle } from "@/lib/api/vehicles";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

export default function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const vehicleQuery = useQuery({
    queryKey: queryKeys.vehicles.detail(id),
    queryFn: () => getVehicle(id),
  });

  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [pricePerDay, setPricePerDay] = useState("");

  useEffect(() => {
    const v = vehicleQuery.data;
    if (!v) return;
    setBrand(v.brand);
    setModel(v.model);
    setPricePerDay(String(v.pricePerDay ?? ""));
  }, [vehicleQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateVehicle(id, {
        brand: brand.trim(),
        model: model.trim(),
        pricePerDay: Number(pricePerDay),
      }),
    onSuccess: () => {
      toast.success("Vehicle updated.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.detail(id) });
      router.replace(`/vehicles/${id}`);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not update vehicle.");
    },
  });

  if (vehicleQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const v = vehicleQuery.data;
  if (!v) {
    return <p className="text-sm text-muted-foreground">Vehicle not found.</p>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          Edit {v.brand} {v.model}
        </h1>
        <Button variant="outline" size="sm" render={<Link href={`/vehicles/${id}`} />}>
          Back
        </Button>
      </div>

      {v.status === "approved" && (
        <Alert>
          <AlertDescription>
            Changing these details sends this vehicle for review again and hides it from customers until it is approved.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Vehicle details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ev-brand">Brand</Label>
            <Input id="ev-brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ev-model">Model</Label>
            <Input id="ev-model" value={model} onChange={(e) => setModel(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ev-price">Price per day</Label>
            <Input
              id="ev-price"
              type="number"
              value={pricePerDay}
              onChange={(e) => setPricePerDay(e.target.value)}
            />
          </div>
          <Button
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? "Saving..." : "Save and continue"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
