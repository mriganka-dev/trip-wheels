import { Suspense } from "react";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { VehicleForm } from "@/components/vehicles/vehicle-form";

export default function NewVehiclePage() {
  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Add a vehicle" />
      <Suspense>
        <VehicleForm />
      </Suspense>
    </div>
  );
}
