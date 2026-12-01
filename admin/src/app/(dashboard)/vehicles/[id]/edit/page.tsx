import { Suspense } from "react";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { VehicleForm } from "@/components/vehicles/vehicle-form";

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Edit vehicle" />
      <Suspense>
        <VehicleForm vehicleId={id} />
      </Suspense>
    </div>
  );
}
